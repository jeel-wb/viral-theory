// Offline pinhole camera. Rays intersect the rotating globe and Saturn's inclined ring plane.
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <vector>
#include <cstdlib>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return {x*k,y*k,z*k};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit()const{return *this*(1/sqrtf(dot(*this)));}
};
struct Map{
 vector<unsigned char> p;
 int w,h;
 Map(const char* name,int W=2048,int H=1024):w(W),h(H){
 p.resize(w*h*3);
 FILE*f=fopen(name,"rb");if(!f||fread(p.data(),1,p.size(),f)!=p.size())exit(2);fclose(f);
 }
 V pixel(int x,int y){auto a=p.data()+3*(clamp(y,0,h-1)*w+((x+w)%w));return {(float)a[0],(float)a[1],(float)a[2]};}
 V at(float u,float v){
 float x=(u-floorf(u))*w,y=v*(h-1);int i=x,j=y;x-=i;y-=j;
 return (pixel(i,j)*(1-x)+pixel(i+1,j)*x)*(1-y)+(pixel(i,j+1)*(1-x)+pixel(i+1,j+1)*x)*y;
 }
};
int main(int argc,char**argv){
 Map earth("earth"),cloud("cloud"),saturn("saturn"),moon("moon"),sky("sky",8192,4096),rings("ring",2048,125);
 int w=atoi(argv[1]),h=atoi(argv[2]);bool portrait=w<h;
 vector<unsigned char> out(w*h*3);
 for(int frame=0;frame<156;frame++){
 int shot=frame/52;
 float t=frame%52/51.f;
 bool sat=shot==1;
 float distance=shot==0?1.74f+.94f*t:sat?3.65f+1.65f*t:3.45f+2.2f*t;
 float roll=shot==0?-.39f+.28f*t:sat?.34f-.21f*t:-.12f;
 float cr=cosf(roll),sr=sinf(roll);
 V eye={0,0,distance},sun=V{-1,.21f,shot==0?-.64f+.75f*t:sat?.45f:-.15f}.unit();
 V north=V{0,1,sat?.11f+.26f*t:.1f}.unit();
 float cx=w*(portrait?.5f:(shot==0?.77f-.17f*t:sat?.42f+.12f*t:.62f));
 float cy=h*(shot==0?.88f-.29f*t:sat?.52f:.52f);
 float focal=min(w,h)*(sat?1.22f:1.29f);
 float fx=shot==0?cx-focal/sqrtf(distance*distance-1)*.87f:w*(.07f+.055f*t),fy=shot==0?cy-focal/sqrtf(distance*distance-1)*.50f:h*.42f;
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
 float a=(x-cx)/focal,b=(cy-y)/focal;
 V ray=V{a*cr+b*sr,b*cr-a*sr,-1}.unit();
 float dx=(x-fx)/float(w),dy=(y-fy)/float(w),f=sqrtf(dx*dx+dy*dy);
 float sx=x/(float)w,sy=y/(float)h;
 V c=sky.at(.5f+(sx-.5f)*.22f+t*.011f,.48f+(sy-.5f)*.15f+.063f*(sx-.5f))*1.92f+V{2,4,10};
 float z=-eye.dot(ray),disc=z*z+1-distance*distance;
 float hit=1e5;
 if(disc>0){
 hit=z-sqrtf(disc);
 V n=eye+ray*hit;
 float u=.5f+atan2f(n.x,n.z)*.159155f+(sat?.24f:.21f+.083f*t);
 float v=.5f-asinf(clamp(n.dot(north),-1.f,1.f))*.31831f;
 float light=max(0.f,n.dot(sun)),rim=powf(max(0.f,1-sqrtf(disc)),3);
 V surface=sat?saturn.at(u,v):earth.at(u,v);
 if(!sat){float coverage=cloud.at(u+.003f*t,v).x/255;surface=surface*(1-coverage)+V{251,252,255}*coverage;}
 if(sat){float k=-n.dot(north)/sun.dot(north);V q=n+sun*k;if(k>0&&q.dot(q)>1.44&&q.dot(q)<4.8)light*=.51;}
 c=surface*(.066f+(sat?1.04f:1.24f)*sqrtf(light))+(sat?V{255,207,130}:V{60,156,255})*(rim*(.22f+1.35f*light));
 }else if(!sat)c=c+V{42,129,255}*(expf(38*disc)*max(.02f,-ray.x*distance));
 if(sat){
 float k=-eye.dot(north)/ray.dot(north);V q=eye+ray*k;float r=sqrtf(q.dot(q));
 if(k>0&&k<hit&&r>1.18&&r<2.21){
 float alpha=rings.at((r-1.18f)/1.03f,.5f).x/255;
 float shadow=q.dot(sun)<0&&q.dot(q)-powf(q.dot(sun),2)<1?.23f:1.f;
 c=c*(1-alpha)+V{235,210,177}*(alpha*shadow);
 }}
 if(shot==2){
 float mx=(x-w*(.22f+.15f*t))/(float)min(w,h),my=(y-h*(.36f+.25f*t))/(float)min(w,h);
 float r=.085f-.044f*t,d=r*r-mx*mx-my*my;
 if(d>0){V n=V{mx,-my,sqrtf(d)}*(1/r);c=moon.at(.4f+atan2f(n.x,n.z)*.159155f,.5f-asinf(n.y)*.31831f)*(.11f+1.51f*max(0.f,n.dot(sun)));}
 }
 if(!sat)c=c+V{255,164,81}*(.42f*expf(-f*9)+1.2f*expf(-f*66)+.18f*expf(-fabsf(dy)*440-fabsf(dx)*6)+3*expf(-f*270));
 float gain=min(1.f,(156-frame)/11.f);
 int offset=3*(y*w+x);
 for(float q:{c.x,c.y,c.z})out[offset++]=min(255.f,q*gain);
 }
 fwrite(out.data(),1,out.size(),stdout);
 }
}
