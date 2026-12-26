import numpy as np
import wave
rng=np.random.default_rng(48)
rate=48000
t=np.arange(14*rate)/rate
def air(width):
 return np.convolve(rng.normal(size=t.size),np.ones(width)/np.sqrt(width),'same')
s=np.maximum(0,t-1.75)
pulse=(1-np.exp(-s*100))*np.exp(-s*1.13)
def swell(at,d):
 return np.exp(-((t-at)/d)**2)
rumble=air(510)*.12+air(82)*.04
out=rumble*(swell(1.7,.69)+3*swell(2.35,1.52)+.56*swell(8,6)+2*swell(13.57,.44))
out+=pulse*(np.sin(6.283*(33*s+9*(1-np.exp(-s*9))))+.14*air(8))
out+=air(30)*(.074*swell(3.35,.23)+.067*swell(5.9,.6)+.05*swell(9.7,.6)+.12*swell(13.87,.3))
out=np.tanh(out)*np.minimum(1,(14-t)*12)*np.minimum(1,t*3)
with wave.open('/tmp/burst.wav','w') as f:
 f.setparams((2,2,rate,0,'NONE','NONE'))
 f.writeframes((np.stack([out,out*.84+np.roll(out,730)*.16],1)*28500).astype('<i2').tobytes())
