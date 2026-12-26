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
}
int W,H,F;vector<V> img;
void dot(float x,float y,V c){
 if(x<0||y<0||x>=W-1||y>=H-1)return;
 int i=int(y)*W+int(x);x-=int(x);y-=int(y);
 img[i]=img[i]+c*((1-x)*(1-y));img[i+1]=img[i+1]+c*(x*(1-y));
 img[i+W]=img[i+W]+c*((1-x)*y);img[i+W+1]=img[i+W+1]+c*(x*y);
}

unsigned char tone(float v){v=max(0.f,v-.001f);return min(255.f,256*sqrtf(v/(1+v)));}
struct M{float a[12];};
M track[192][40];
void draw(const vector<Point>&cloud,int count,const M&m,float power){
 if(power<=0)return;
 auto a=m.a;
 for(int i=0;i<count;i++){
 auto &q=cloud[i];auto p=q.p;
 auto coord=[&](int j){return a[j]*p.x+a[j+1]*p.y+a[j+2]*p.z+a[j+3];};
 float z=-coord(8);if(z<.05)continue;
 float k=F/z;
 dot(W*.5f+coord(0)*k,H*.5f-coord(4)*k,q.col*(power*min(4.f,1/z)*smooth((z-.05f)*9)));
 }}
void frame(int f){
 float t=f/24.f;
 fill(img.begin(),img.end(),V{});
 auto m=track[f-1];
 float fade=1-smooth((t-6.05)/.38);
 float power=smooth((t-2.34)/.62)*fade;
 for(auto q:stars){
 float z=q.p.z+3.6-5.4*smooth((t-1.7)/4.9);if(z<.1)z+=10;
 dot(W*.5+F*q.p.x/z,H*.5+F*q.p.y/z,q.col*(.43*power+.075));
 }
 draw(blast,blast.size(),m[0],smooth((t-.36)/.75)*(1-smooth((t-1.57)/.77))*3);
 for(int i=2;i<40;i++)draw(spiral,48000,m[i],power*1.8);
 draw(spiral,spiral.size(),m[1],power*(.065+1.09*smooth((t-3.2)/2.36)));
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

 float s=t-.59;
 float intensity=.003+7*expf(-abs(s)*8)+.052f*power;
 float flash=expf(-sq((t-6.22f)/.099f))*.51f;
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

 ifstream data("/tmp/space.bin",ios::binary);
 for(auto cloud:{&blast,&spiral}){
 int n;data.read((char*)&n,4);cloud->resize(n);data.read((char*)cloud->data(),n*sizeof(Point));}
 for(auto& q:blast)q.col=q.col*(1-smooth((sq(q.p.x)+sq(q.p.y)-.39f)*1.7f));
 data.read((char*)track,sizeof(track));if(!data)return 2;
 if(argc>3)frame(atoi(argv[3]));else for(int i=1;i<=192;i++)frame(i);
}
