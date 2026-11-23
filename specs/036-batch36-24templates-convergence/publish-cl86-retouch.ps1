param([string]$Source,[string]$Generated,[string]$Destination)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
public static class Batch36CutoutPatch {
 public static void Apply(string source,string generated,string output) {
  using(var original=new Bitmap(source)) using(var ai=new Bitmap(generated)) using(var scaled=new Bitmap(original.Width,original.Height)) {
   using(var g=Graphics.FromImage(scaled)) {g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.DrawImage(ai,0,0,original.Width,original.Height);}
   // Align each generated fabric patch to the original cutout edge. Original
   // alpha is retained exactly, including antialiasing and the sticker outline.
   for(int region=0;region<2;region++) {
    int x0=region==0?410:750,y0=region==0?785:1370,w=region==0?135:125,h=region==0?105:110,shift=region==0?24:14;
    for(int y=y0;y<y0+h;y++) for(int x=x0;x<x0+w;x++) {
     var p=original.GetPixel(x,y);if(p.A==0)continue;
     double edge=Math.Min(Math.Min(x-x0,x0+w-1-x),Math.Min(y-y0,y0+h-1-y));
     double a=Math.Min(1.0,edge/10.0);
     if(region==0) {double distance=Math.Abs(y-(1100-.56*x))/Math.Sqrt(1+.56*.56);a*=Math.Max(0,Math.Min(1,(26-distance)/8));}
     a=a*a*(3-2*a);if(a<=0)continue;
     var q=scaled.GetPixel(x-shift,y);if(q.A<200)q=p;
     original.SetPixel(x,y,Color.FromArgb(p.A,(int)Math.Round(p.R*(1-a)+q.R*a),(int)Math.Round(p.G*(1-a)+q.G*a),(int)Math.Round(p.B*(1-a)+q.B*a)));
    }
   }
   original.Save(output,ImageFormat.Png);
  }
 }
}
'@
[Batch36CutoutPatch]::Apply($Source,$Generated,$Destination)
