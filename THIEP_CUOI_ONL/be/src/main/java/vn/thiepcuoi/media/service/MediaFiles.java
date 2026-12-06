package vn.thiepcuoi.media.service;

import vn.thiepcuoi.common.exception.BusinessValidationException;
import javax.imageio.ImageIO;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.charset.StandardCharsets;

/** Decode image headers before allocating pixels; re-encoding drops EXIF/location metadata. */
public final class MediaFiles {
    private MediaFiles() {}
    public record Checked(byte[] content, byte[] thumbnail, String mime, String extension, int width, int height) {}
    public static Checked check(byte[] bytes, byte[] clientThumbnail) throws IOException {
        if(bytes.length==0 || bytes.length>20*1024*1024) throw invalid("Tệp phải có kích thước từ 1 byte đến 20 MB.");
        if(isMp3(bytes)) return new Checked(bytes,null,"audio/mpeg","mp3",0,0);
        if(isWebp(bytes)) {
            int[] dimensions=webpDimensions(bytes); checkDimensions(dimensions[0],dimensions[1]);
            if(clientThumbnail==null) throw invalid("Ảnh WebP cần ảnh thu nhỏ. Hãy tải ảnh qua thư viện Lovea.");
            BufferedImage thumbnail=decode(clientThumbnail);
            return new Checked(bytes,encode(resize(thumbnail,640),"png"),"image/webp","webp",dimensions[0],dimensions[1]);
        }
        String format=bytes.length>=8 && bytes[0]==(byte)0x89 && bytes[1]=='P' && bytes[2]=='N' && bytes[3]=='G' ? "png" : bytes.length>=3 && bytes[0]==(byte)0xff && bytes[1]==(byte)0xd8 && bytes[2]==(byte)0xff ? "jpeg" : bytes.length>=6 && new String(bytes,0,6,StandardCharsets.US_ASCII).startsWith("GIF8") ? "gif" : null;
        if(format==null) throw invalid("Nội dung tệp không phải ảnh JPG, PNG, WebP, GIF hoặc MP3 hợp lệ.");
        BufferedImage image=decode(bytes);
        if(format.equals("jpeg"))image=orient(image,jpegOrientation(bytes));
        // GIF animation is retained; JPEG/PNG are optimized without stripping transparency.
        byte[] content=format.equals("gif") ? bytes : encode(resize(image,3200),format.equals("jpeg")?"jpg":"png");
        BufferedImage thumbnail=resize(image,640);
        return new Checked(content,encode(thumbnail,"png"),"image/"+format,format.equals("jpeg")?"jpg":format,image.getWidth(),image.getHeight());
    }
    private static BufferedImage decode(byte[] bytes) throws IOException {
        if(bytes.length>20*1024*1024) throw invalid("Ảnh quá lớn.");
        try(var stream=ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers=ImageIO.getImageReaders(stream);if(!readers.hasNext())throw invalid("Không giải mã được ảnh.");
            var reader=readers.next();
            try{reader.setInput(stream);checkDimensions(reader.getWidth(0),reader.getHeight(0));return reader.read(0);}
            finally{reader.dispose();}
        }
    }
    private static void checkDimensions(int width,int height) {
        if(width<1||height<1||width>14000||height>14000||(long)width*height>40_000_000)throw invalid("Ảnh vượt giới hạn 40 megapixel hoặc kích thước không hợp lệ.");
    }
    private static BufferedImage resize(BufferedImage source,int max) {
        double ratio=Math.min(1, max/(double)Math.max(source.getWidth(),source.getHeight()));
        int width=Math.max(1,(int)Math.round(source.getWidth()*ratio)),height=Math.max(1,(int)Math.round(source.getHeight()*ratio));
        var image=new BufferedImage(width,height,source.getColorModel().hasAlpha()?BufferedImage.TYPE_INT_ARGB:BufferedImage.TYPE_INT_RGB);
        var graphics=image.createGraphics();try{graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION,RenderingHints.VALUE_INTERPOLATION_BICUBIC);graphics.drawImage(source,0,0,width,height,null);}finally{graphics.dispose();}return image;
    }
    private static int jpegOrientation(byte[] bytes) {
        try {
            int position=2;
            while(position+4<bytes.length && bytes[position]==(byte)0xff) {
                int marker=bytes[position+1]&255, length=((bytes[position+2]&255)<<8)|(bytes[position+3]&255);
                if(length<2||position+length+2>bytes.length)break;
                if(marker==0xe1&&length>=16&&bytes[position+4]=='E'&&bytes[position+5]=='x'&&bytes[position+6]=='i'&&bytes[position+7]=='f') {
                    int start=position+10;boolean little=bytes[start]=='I'&&bytes[start+1]=='I';
                    var buffer=java.nio.ByteBuffer.wrap(bytes).order(little?java.nio.ByteOrder.LITTLE_ENDIAN:java.nio.ByteOrder.BIG_ENDIAN);
                    int directory=start+buffer.getInt(start+4);if(directory<start||directory+2>position+length+2)return 1;
                    int count=buffer.getShort(directory)&0xffff;
                    for(int i=0;i<count;i++){int entry=directory+2+i*12;if(entry+12>position+length+2)break;if((buffer.getShort(entry)&0xffff)==0x0112){int value=buffer.getShort(entry+8)&0xffff;return value>=1&&value<=8?value:1;}}
                }
                if(marker==0xda)break;position+=length+2;
            }
        }catch(IndexOutOfBoundsException ignored){/* Malformed EXIF is discarded with metadata. */}
        return 1;
    }
    private static BufferedImage orient(BufferedImage source,int orientation) {
        if(orientation==1)return source;int w=source.getWidth(),h=source.getHeight();
        var target=new BufferedImage(orientation>=5?h:w,orientation>=5?w:h,BufferedImage.TYPE_INT_RGB);
        var transform=switch(orientation){
            case 2->new java.awt.geom.AffineTransform(-1,0,0,1,w,0);
            case 3->new java.awt.geom.AffineTransform(-1,0,0,-1,w,h);
            case 4->new java.awt.geom.AffineTransform(1,0,0,-1,0,h);
            case 5->new java.awt.geom.AffineTransform(0,1,1,0,0,0);
            case 6->new java.awt.geom.AffineTransform(0,1,-1,0,h,0);
            case 7->new java.awt.geom.AffineTransform(0,-1,-1,0,h,w);
            case 8->new java.awt.geom.AffineTransform(0,-1,1,0,0,w);
            default->new java.awt.geom.AffineTransform();};
        var graphics=target.createGraphics();try{graphics.drawImage(source,transform,null);}finally{graphics.dispose();}return target;
    }
    private static byte[] encode(BufferedImage image,String format) throws IOException {
        var output=new ByteArrayOutputStream();if(!ImageIO.write(image,format,output))throw invalid("Không thể xử lý ảnh.");return output.toByteArray();
    }
    private static boolean isMp3(byte[] bytes) {return bytes.length>=10 && ((bytes[0]=='I'&&bytes[1]=='D'&&bytes[2]=='3')||(bytes[0]==(byte)0xff&&(bytes[1]&0xe0)==0xe0&&(bytes[1]&0x06)!=0));}
    private static boolean isWebp(byte[] bytes) {return bytes.length>=30&&new String(bytes,0,4,StandardCharsets.US_ASCII).equals("RIFF")&&new String(bytes,8,4,StandardCharsets.US_ASCII).equals("WEBP");}
    private static int little24(byte[] bytes,int index){return (bytes[index]&255)|((bytes[index+1]&255)<<8)|((bytes[index+2]&255)<<16);}
    private static int[] webpDimensions(byte[] bytes) {
        String chunk=new String(bytes,12,4,StandardCharsets.US_ASCII);
        if(chunk.equals("VP8X"))return new int[]{little24(bytes,24)+1,little24(bytes,27)+1};
        if(chunk.equals("VP8L")&&bytes[20]==0x2f){int bits=little24(bytes,21)|((bytes[24]&255)<<24);return new int[]{(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1};}
        if(chunk.equals("VP8 ")&&bytes[23]==(byte)0x9d&&bytes[24]==1&&bytes[25]==0x2a)return new int[]{((bytes[26]&255)|((bytes[27]&255)<<8))&0x3fff,((bytes[28]&255)|((bytes[29]&255)<<8))&0x3fff};
        throw invalid("WebP không hợp lệ.");
    }
    private static BusinessValidationException invalid(String message){return new BusinessValidationException(message);}
}
