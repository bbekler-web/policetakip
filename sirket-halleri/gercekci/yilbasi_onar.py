"""Yılbaşı videosunda 5. sahnede takımı yanlış kişi giymişti: görüntüyü eldeki doğru sahnelerle değiştirir."""
import subprocess
g='cikti/yilbasi-1.mp4'
v=("[0:v]split=4[a][b][c][d];"
"[a]trim=0:8.3,setpts=PTS-STARTPTS,fps=24[va];"
"[b]trim=2.1:2.5,setpts=(PTS-STARTPTS)*1.625,minterpolate=fps=24,tpad=stop_mode=clone:stop=9,trim=0:0.65,setpts=PTS-STARTPTS[vb];"
"[c]trim=11.5:11.92,setpts=(PTS-STARTPTS)*3.4,minterpolate=fps=24,tpad=stop_mode=clone:stop=9,trim=0:1.4,setpts=PTS-STARTPTS[vc];"
"[d]trim=11.92,setpts=PTS-STARTPTS,fps=24[vd];"
"[va][vb][vc][vd]concat=n=4:v=1[v];"
"[0:a]asplit=5[p][q][r][s][t];"
"[p]atrim=0:7.44,asetpts=PTS-STARTPTS[ap];"
"[q]atrim=7.44:8.3,asetpts=PTS-STARTPTS,volume=4.5,alimiter=limit=0.6:level=0,afade=t=out:st=0.82:d=0.04[aq];"
"[r]atrim=9.13:9.78,asetpts=PTS-STARTPTS,afade=t=in:d=0.02[ar];"
"[s]atrim=9.78:11.18,asetpts=PTS-STARTPTS,highpass=f=450,lowpass=f=3000,volume=1.9,alimiter=limit=0.7:level=0[as];"
"[t]atrim=11.92,asetpts=PTS-STARTPTS[at];"
"[ap][aq][ar][as][at]concat=n=5:v=0:a=1[o]")
subprocess.run(['ffmpeg','-v','error','-y','-i',g,'-filter_complex',v,'-map','[v]','-map','[o]','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','cikti/yilbasi-1d.mp4'],check=True)
