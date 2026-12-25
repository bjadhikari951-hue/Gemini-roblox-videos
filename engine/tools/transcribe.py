# Fill SRT gaps: python3 transcribe.py "[[t0,t1],...]" out.json  (env VOICE=voice.wav, ASR_MODEL=<dir>/turbo-). Model: github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2 ; pip install sherpa-onnx. Pads 1.5 s of silence so the last word is not cut.
import sherpa_onnx, numpy as np, subprocess, sys, json, time
import os; M=os.environ.get("ASR_MODEL","sherpa-onnx-whisper-turbo/turbo-")
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',tokens=M+'tokens.txt',language='ur',task='transcribe',num_threads=2)
raw=subprocess.run(['ffmpeg','-v','error','-i',os.environ.get("VOICE","voice.wav"),'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.float32)
segs=json.loads(sys.argv[1]); out=[]
for a,b in segs:
    t=time.time(); s=rec.create_stream(); s.accept_waveform(16000,np.concatenate([x[int(a*16000):int(b*16000)],np.zeros(24000,np.float32)])); rec.decode_stream(s)
    print(f'{a:.2f}-{b:.2f} [{time.time()-t:.1f}s] {s.result.text}',flush=True); out.append([a,b,s.result.text])
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
