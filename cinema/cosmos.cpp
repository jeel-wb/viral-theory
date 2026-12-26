#include <bits/stdc++.h>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator*(float k)const{return{x*k,y*k,z*k};}
 V roll(float c,float s)const{return{x*c-y*s,y*c+x*s,z};}
 V tilt(float c,float s)const{return{x,y*c-z*s,y*s+z*c};}
};
struct Point{V p,col;};
mt19937 gen(352);
float u(){return gen()*2.3283064e-10f;}
float n(){static normal_distribution<float> g;return g(gen);}
float sq(float x){return x*x;}
float smooth(float x){x=clamp(x,0.f,1.f);return x*x*(3-2*x);}
const V gold{1,.418,.125},blue{.19,.49,1},ice{.69,.86,1},rose{1,.12,.28};
vector<Point> spiral,blast,stars;
void seed(){
 for(int i=0;i<26000;i++)stars.push_back({{u()*8-4,u()*8-4,u()*10},ice*(.012f+powf(u(),32)*9)});
 // Ejecta in turbulent filaments
 for(int i=0;i<4400;i++){
 float a=u()*6.283,b=n()*.45,r=.45+.55*u();
 for(int j=0;j<55;j++){
 float h=a+n()*.011,l=b+n()*.026,d=r*(1-.36*u()*u());
 blast.push_back({{d*cosf(h),d*sinf(h),d*l},(u()<.45?gold:blue)*(.03f+sq(u())*.26f+powf(u(),100)*7)});
 }}
 for(int i=0;i<135000;i++){
 float a=u()*6.283,r=1+n()*.013;
 blast.push_back({{cosf(a)*r,sinf(a)*r,n()*.012f},(u()<.85?gold:ice)*.17f});
 }
 // logarithmic arms, star-forming regions, bulge
 for(int i=0;i<56000;i++){
 float r=.03+1.18*u(),a=i%4*1.5708+3.6*logf(r+.18)+n()*(i%3?.15:.62)+.09*sinf(r*27);
 float spread=.001+.032*sq(u());
 V c=i%25==0?rose:(i%6==0?gold:blue);
 float lum=(1.3-r)*(.014+.05*u());
 for(int j=0;j<14;j++){
 float x=r*cosf(a)+n()*spread,y=r*sinf(a)+n()*spread;
 spiral.push_back({{x,y,n()*.021f},c*(lum*(u()<.006?175:1))});
 }}
 for(int i=0;i<180000;i++){
 float k=.185*abs(n());
 spiral.push_back({{n()*k,n()*k*.66f,n()*k*.41f},gold*.095f});
 }
 shuffle(spiral.begin(),spiral.end(),gen);
}
int W,H,F;vector<V> img;
void dot(float x,float y,V c){
 if(x<0||y<0||x>=W-1||y>=H-1)return;
 int i=int(y)*W+int(x);x-=int(x);y-=int(y);
 img[i]=img[i]+c*((1-x)*(1-y));img[i+1]=img[i+1]+c*(x*(1-y));
 img[i+W]=img[i+W]+c*((1-x)*y);img[i+W+1]=img[i+W+1]+c*(x*y);
}
void draw(vector<Point>&pts,int count,V center,float size,float a,float b,float roll,float light){
 if(light<=0)return;
 float ca=cosf(a),sa=sinf(a),cb=cosf(b),sb=sinf(b),cr=cosf(roll),sr=sinf(roll);
 for(int i=0;i<count;i++){
 auto &q=pts[i];V p=q.p.roll(ca,sa).tilt(cb,sb).roll(cr,sr)*size+center;
 if(p.z<.09)continue;
 float k=F/p.z;
 dot(W*.5+p.x*k,H*.5+p.y*k,q.col*(light*min(5.f,1/p.z)));
 }}
unsigned char tone(float v){v=max(0.f,v-.0014f);return min(255.f,256*sqrtf(v/(1+v)));}
void frame(float t){
 fill(img.begin(),img.end(),V{});
 float journey=smooth((t-4)/9.8),d=6.4-5.65*journey;
 float power=smooth((t-3.7)/2);
 for(auto q:stars){
 float z=q.p.z+4-5*journey;if(z<.1)z+=10;
 dot(W*.5+F*q.p.x/z,H*.5+F*q.p.y/z,q.col*(power*.44f));
 }
 float s=max(0.f,t-1.75f),r=.001+powf(s,.78)*.49;
 float cam=t<3.35?1.82-.16*s:1.7-.37*(t-3.35);
 float tilt=t<3.35?.46+s*.18:1.44-.14*(t-3.35);
 draw(blast,blast.size(),{0,0,cam},r,t*.09,tilt,t<3.35?-.26:.39-.075*s,smooth(s*4)*(1-smooth((t-4.4)/2))*1.6);
 for(int i=0;i<44;i++){
 float z=d-4.6+fmodf(i*2.33,6);
 if(z<.2)continue;
 float angle=i*2.4+.08*t,dist=.84+fmodf(i*.737,3.2);
 float size=.16+.28*sq(cosf(i*73));
 draw(spiral,27000,{cosf(angle)*dist,sinf(angle)*dist,z},size,i+t*.06,.4+sin(i)*.94,i*45,.85*power*smooth(z-.2));
 }
 draw(spiral,spiral.size(),{0,0,d},1,t*.12,1.35-.82*smooth((t-7)/5)+.77*smooth((t-12)/2),-.62+.055*(t-6),power*(.12+1.42*journey));
 // Multiscale optical scattering
 for(int scale:{3,11,42}){
 int w=W/scale+3,h=H/scale+3;
 vector<V> l(w*h);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 int k=(y/scale+1)*w+x/scale+1;l[k]=l[k]+img[y*W+x];}
 auto orig=l;for(int i=w;i<w*(h-1);i++)l[i]=(orig[i]+orig[i-1]+orig[i+1])*(.333f/(scale*scale));
 orig=l;for(int i=w;i<w*(h-1);i++)l[i]=(orig[i]+orig[i-w]+orig[i+w])*.333f;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 float X=x/float(scale)+.5,Y=y/float(scale)+.5;
 int k=int(Y)*w+int(X);float f=X-int(X),g=Y-int(Y);
 auto row=[&](int j){return l[j]*(1-f)+l[j+1]*f;};
 img[y*W+x]=img[y*W+x]+(row(k)*(1-g)+row(k+w)*g)*.55f;
 }}
 float intensity=.003+.025*sq(t)+3*smooth((t-1.5)/.3);
 if(s>0)intensity=4/(1+s*6)*(1-smooth((t-4)/2));
 float flash=sq(smooth((t-13.35)/.65));
 static vector<unsigned char> out(W*H*3);
 for(int i=0;i<W*H;i++){
 float x=(i%W-W*.5)/F,y=(i/W-H*.5)/F,rr=x*x+y*y;
 float v=intensity*(.012/(.0001+rr)+.3/(.014+abs(y)*150+abs(x)*2));
 V col=img[i]*(1/(1+.8*rr))+(s>.6?blue:gold)*v+ice*(flash*.42f/(.003f+rr*.35f));
 out[i*3]=tone(col.x);out[i*3+1]=tone(col.y);out[i*3+2]=tone(col.z);
 }
 fwrite(out.data(),1,out.size(),stdout);
}
int main(int argc,char**argv){
 W=atoi(argv[1]);H=atoi(argv[2]);F=min(W,H);img.resize(W*H);seed();
 if(argc>3)frame(atof(argv[3]));else for(int i=0;i<336;i++)frame(i/24.f);
}
