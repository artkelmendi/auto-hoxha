import sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im=np.asarray(Image.open(src).convert('RGB')).astype(float)
H,W,_=im.shape
Wc=np.array([255,255,255.]); K=np.array([25,25,25.]); R=np.array([172,36,50.])
# p - W = k (K-W) + r (R-W)  -> least squares per pixel
A=np.stack([K-Wc,R-Wc],1)            # 3x2
pinv=np.linalg.pinv(A)              # 2x3
d=(im-Wc).reshape(-1,3).T           # 3xN
kr=(pinv@d).T.reshape(H,W,2)
k=np.clip(kr[...,0],0,1); r=np.clip(kr[...,1],0,1)
# kill the grey frame on the right/bottom edge
k[:, W-14:]=0; k[H-14:, :]=0; r[:, W-14:]=0; r[H-14:, :]=0
S=4
for name,a in (('black',k),('red',r)):
    img=Image.fromarray((a*255).astype(np.uint8)).resize((W*S,H*S),Image.BICUBIC)
    m=(np.asarray(img)>127)
    # potrace traces dark pixels -> write mask as black-on-white
    Image.fromarray(np.where(m,0,255).astype(np.uint8)).save(f"{out}/{name}.png")
    print(name, m.sum()//(S*S))
