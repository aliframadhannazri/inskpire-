"""SIRAT 01 promo soundtrack: original, synthesised. 96 bpm, 14 bars, 35 s. Every cue is timed to the picture."""
import numpy as np, wave, sys
SR=48000;N=35*SR;rng=np.random.default_rng(11);bus={k:np.zeros((N,2)) for k in('mus','drm','sfx')}
def filt(x,lo=0,hi=0,o=4):
    f=np.fft.rfftfreq(len(x),1/SR);H=np.ones_like(f)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*o))
    if hi:H*=1/np.sqrt(1+(f/hi)**(2*o))
    return np.fft.irfft(np.fft.rfft(x)*H,len(x))
def T(d):return np.arange(int(d*SR))/SR
def put(b,x,t,g=1,p=0):
    i=int(round(t*SR));
    if i<0:x=x[-i:];i=0
    x=x[:N-i];bus[b][i:i+len(x),0]+=x*g*np.cos((p+1)*np.pi/4)*1.414;bus[b][i:i+len(x),1]+=x*g*np.sin((p+1)*np.pi/4)*1.414
def nz(d):return rng.standard_normal(int(d*SR))
def gong(f,d=5,b=1):
    t=T(d);x=sum(a*np.sin(2*np.pi*f*r*(1+.004*np.exp(-t*3))*t+i)*np.exp(-t*k) for i,(r,a,k) in enumerate([(1,1,.7),(1.007,.6,.8),(2.02,.5*b,1.3),(2.74,.4*b,1.8),(3.76,.28*b,2.6),(5.1,.16*b,4),(6.9,.1*b,6)]))
    return x*np.minimum(1,t/.006)*.4
def bar(f,d=1.6): # saron/gambang-like struck bar
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*4.2)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*9)+.22*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*18))*np.minimum(1,t/.0015)*.5
def kompang(o=1):
    t=T(.42);f=95+130*np.exp(-t*34);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*11);return x+.35*filt(nz(.42),900,5200)*np.exp(-t*(38 if o else 70))
def tak():
    t=T(.16);return .5*np.sin(2*np.pi*410*t)*np.exp(-t*50)+.6*filt(nz(.16),1500,8000)*np.exp(-t*60)
def sub(d=1.5,f0=78,f1=36):
    t=T(d);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*9))/SR))*np.exp(-t*2.6)
def shk(d=.07):
    t=T(d);return filt(nz(d),5200,12000)*np.exp(-t*45)
def whoosh(d=.7,lo=300,hi=5200,pk=.62):
    t=T(d);u=t/d;e=np.where(u<pk,(u/pk)**2.4,((1-u)/(1-pk))**1.7);return (filt(nz(d),lo,hi*.35)*(1-u)+filt(nz(d),lo*2,hi)*u)*e
def riser(d):
    t=T(d);u=t/d;f=160*2**(u*2.2);return (.5*filt(nz(d),900,9000)*u**2.6+.22*np.sin(2*np.pi*np.cumsum(f)/SR)*u**2)
def impact():
    t=T(2.2);x=np.zeros(len(t));s=sub(2.2,110,34);x+=s;x+=.55*filt(nz(2.2),60,900)*np.exp(-t*7);x[:len(t)]+=.25*filt(nz(2.2),2500,9000)*np.exp(-t*22);return x
B=.625;D3=146.83
sc=[1,16/15,6/5,4/3*1.03,3/2,8/5,9/5*.99] # dark mode close to pelog
def nt(k):return D3*sc[k%7]*2**(k//7)
# bed: drone that opens as the film goes
t=np.arange(N)/SR
dr=sum(a*np.sin(2*np.pi*f*t+2.2*np.sin(2*np.pi*.11*t+i)) for i,(f,a) in enumerate([(73.4,.5),(110.1,.28),(146.9,.2),(147.5,.18),(220.6,.1)]))
air=filt(nz(35),250,1400)*(.5+.5*np.sin(2*np.pi*.07*t))
env=np.interp(t,[0,.15,2.4,2.5,12.4,12.5,15,20.5,24.4,27.4,27.5,30,33.6,35],[0,.5,.75,.45,.6,.75,.55,.75,.5,.8,.6,.5,.4,0])
bus['mus']+=((dr*.26+air*.05)*env)[:,None]*np.array([1,.96])
# bass from 15 s
for b in np.arange(15,30,B):
    k={0:0,1:0,2:5,3:4,4:0,5:3}[int((b-15)//2.5)%6];d=T(.5);f=nt(k)/2;x=np.tanh(1.8*np.sin(2*np.pi*f*d)+.5*np.sin(4*np.pi*f*d))*np.exp(-d*5)*np.minimum(1,d/.005)
    put('mus',x,b,.26);put('mus',x,b+B*.75,.13)
# struck-bar motif
mot=[7,None,8,7,None,4,5,None,7,None,11,9,8,None,7,4]
for bar0 in range(1,12):
    for s,k in enumerate(mot):
        tt=bar0*2.5+s*B/4
        if k is None or (tt<5) :continue
        g=.12 if tt<15 else .17
        if 24.375<=tt<27.5 and s%2:continue
        put('mus',bar(nt(k+(7 if bar0%4==3 and s>8 else 0))),tt,g,(-.5,.5)[s%2]);put('mus',bar(nt(k)),tt+B*.75,g*.3,(.7,-.7)[s%2])
# drums
for i in range(int(35/B)):
    b=i*B
    if b<2.5 or b>=30:continue
    q=i%4
    if b<15:
        if q==0:put('drm',kompang(),b,.5)
        if q==2:put('drm',tak(),b,.22,.3)
        if q==3:put('drm',kompang(0),b+B/2,.26,-.2)
    else:
        if q in(0,2):put('drm',kompang(),b,.62)
        if q in(1,3):put('drm',tak(),b,.38,.2)
        put('drm',kompang(0),b+B*.75,.24,-.25)
        for s in range(4):put('drm',shk(),b+s*B/4,.10 if s%2 else .17,.4)
# cues
def rt(x):
    for z in(10.625,8.75,6.875,5.0):
        if x>=z:return z+B-.08+(x-z)/1.42
for tt in(5,6.875,8.75,10.625,24.375,25,25.625,26.25,26.875):put('sfx',kompang(),tt,.85);put('sfx',filt(nz(.25),1200,9000)*np.exp(-T(.25)*30),tt,.4)
for tt in(6.875,8.75,10.625,24.375):put('sfx',impact(),tt,.5)
for tt,g in[(1.25,.62),(2.5,.8),(5,.55),(12.5,.75),(15,.7),(20.625,.75),(27.5,.95),(30.0,.6)]:put('sfx',impact(),tt,g)
for tt,f in[(0,73.4),(2.5,98),(12.5,73.4),(20.625,98),(27.5,73.4),(30.5,146.8)]:put('sfx',gong(f,5 if tt<30 else 4.6),tt,.5)
for e,d,g in[(1.25,.55,.3),(2.5,1.0,.55),(5.6,.4,.3),(7.48,.4,.28),(9.36,.4,.28),(11.23,.4,.28),(6.875,.4,.24),(8.75,.4,.24),(10.625,.4,.24),(12.5,.8,.5),(15,.5,.38),(20.625,.9,.55),(24.4,.6,.38),(27.5,.9,.5),(30.05,.6,.34)]:
    w=whoosh(d,pk=.86);put('sfx',w,e-d*.86,g,-.3 if int(e)%2 else .3)
put('sfx',riser(2.4),25.1,.5);put('sfx',riser(1.1),1.35,.3)
d=T(.5);u=d/.5;f=1450+500*np.sin(np.pi*u)+18*np.sin(2*np.pi*6*d) # the whistle
put('sfx',(np.sin(2*np.pi*np.cumsum(f)/SR)+.12*filt(nz(.5),1200,3000))*np.sin(np.pi*u)**.6,5.08,.17,.4)
h=T(.8);put('sfx',filt(nz(.8),3800,11000)*(.55+.45*np.sin(2*np.pi*26*h))*np.sin(np.pi*h/.8)**1.2,rt(5.95),.24,.4) # the snake
for tt in(7.32,7.64,7.96,8.28):put('sfx',whoosh(.26,1500,9000,.4),rt(tt),.42,.45)            # broom strokes
for i in range(5):
    c=T(.35);put('sfx',(np.sin(2*np.pi*(3100+i*340)*c)+.6*np.sin(2*np.pi*(5230+i*410)*c))*np.exp(-c*16),rt(7.94+i*.16),.1,.5) # coins
for i in range(8):put('sfx',tak()[:3000]*np.exp(-T(3000/SR)*90),rt(8.98+i*.12),.55,.3)                      # clock
for tt in(9.98,10.2,10.32):put('sfx',bar(1174.7,1.8),rt(tt),.13,.3)                                     # alarm on the gift
x=gong(55,2.2,.4);put('sfx',x[::-1],9.6+.0,.0);put('sfx',gong(55,3,.6),rt(11.85),.55)                       # eclipse closes
for tt in(12.6,13.0,13.5,14.05):p=whoosh(.42,900,8000,.5);put('sfx',p,tt,.34,.5);put('sfx',p[::-1]*.6,tt+.05,.2,-.5) # pages
for tt in(16.875,18.75,26.5):c=T(.05);put('sfx',(filt(nz(.05),1800,7000)+np.sin(2*np.pi*900*c))*np.exp(-c*120),tt,.35)     # taps
for tt in(21.2,21.9,22.5,23.1):put('sfx',whoosh(.7,200,3600,.5),tt-.35,.26,(-.8,.8)[int(tt*10)%2])         # cards passing
put('sfx',bar(587.3,2.5),32.2,.22);put('sfx',bar(880,2.5),32.36,.16)
# space: short synthetic hall on music and effects
ir=nz(1.9)*np.exp(-T(1.9)*3.4);ir=filt(ir,220,5200);ir/=np.sqrt((ir**2).sum());L=N+len(ir)
def rev(x,s):return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],L)*np.fft.rfft(np.roll(ir,s*c),L),L)[:N] for c in(0,1)],1)
duck=np.ones(N)
for tt in(2.5,12.5,15,20.625,27.5):i=int(tt*SR);n=int(.5*SR);duck[i:i+n]=np.minimum(duck[i:i+n],np.linspace(.45,1,n))
m=bus['mus']*duck[:,None]+.28*rev(bus['mus'],311)+bus['drm']*.95+.07*rev(bus['drm'],311)+bus['sfx']*.9+.2*rev(bus['sfx'],311)
stem='music' if len(sys.argv)>2 else ''
m=np.stack([filt(m[:,c],28) for c in(0,1)],1);m*=np.interp(t,[0,.004,34.2,35],[0,1,1,0])[:,None]
m/=np.abs(m).max();m=np.tanh(m*2.3)/np.tanh(2.3)*.8
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
