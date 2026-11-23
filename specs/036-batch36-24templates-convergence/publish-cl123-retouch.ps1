param([string]$Source,[string]$Generated,[string]$Destination)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
public static class Batch36PortraitPatch {
 public static void Apply(string source,string generated,string output) {
  using(var original=new Bitmap(source)) using(var ai=new Bitmap(generated)) using(var scaled=new Bitmap(original.Width,original.Height)) {
   using(var g=Graphics.FromImage(scaled)) {g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.DrawImage(ai,0,0,original.Width,original.Height);}
   int[,] boxes={{145,325,185,100},{275,520,180,105},{405,715,190,110}};
   double[] intercepts={490,760,1000},slopes={.5,.53,.45};
   for(int region=0;region<3;region++) {
    int x0=boxes[region,0],y0=boxes[region,1],w=boxes[region,2],h=boxes[region,3];
    for(int y=y0;y<y0+h;y++) for(int x=x0;x<x0+w;x++) {
     double edge=Math.Min(Math.Min(x-x0,x0+w-1-x),Math.Min(y-y0,y0+h-1-y));
     double distance=Math.Abs(y-(intercepts[region]-slopes[region]*x))/Math.Sqrt(1+slopes[region]*slopes[region]);
     double a=Math.Min(1,edge/8.0)*Math.Max(0,Math.Min(1,(24-distance)/8));
     a=a*a*(3-2*a);if(a<=0)continue;
     var p=original.GetPixel(x,y);var q=scaled.GetPixel(x,y);
     original.SetPixel(x,y,Color.FromArgb(p.A,(int)Math.Round(p.R*(1-a)+q.R*a),(int)Math.Round(p.G*(1-a)+q.G*a),(int)Math.Round(p.B*(1-a)+q.B*a)));
    }
   }
   original.Save(output,ImageFormat.Png);
  }
 }
}
'@
[Batch36PortraitPatch]::Apply($Source,$Generated,$Destination)
