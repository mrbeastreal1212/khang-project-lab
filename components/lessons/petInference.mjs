const dimensions=[ [324,12], [2592,24], [5184,24], [384,1] ];

export function validatePetModel(model) {
  if(model?.format!=="kpl-pets-cnn32-v1" || JSON.stringify(model.labels)!==JSON.stringify(["cat","dog"]) ||
     !Array.isArray(model.layers) || model.layers.length!==4 ||
     model.layers.some((l,i)=>["w","b"].some((key,j)=>!Array.isArray(l?.[key]) || l[key].length!==dimensions[i][j] || !l[key].every(Number.isFinite))))
    throw Error("Invalid pet classifier / Mô hình thú cưng không hợp lệ.");
}

function convolve(input,side,channels,{w,b}) {
  const width=side-2,filters=b.length,output=new Float32Array(width*width*filters);
  for(let y=0;y<width;y++) for(let x=0;x<width;x++) {
    const offset=(y*width+x)*filters;
    output.set(b,offset);
    for(let ky=0;ky<3;ky++) for(let kx=0;kx<3;kx++) {
      let src=((y+ky)*side+x+kx)*channels;
      let weight=(ky*3+kx)*channels*filters;
      for(let c=0;c<channels;c++,src++) {
        const value=input[src];
        for(let f=0;f<filters;f++,weight++) output[offset+f]+=value*w[weight];
      }
    }
    for(let f=0;f<filters;f++) output[offset+f]=Math.max(0,output[offset+f]);
  }
  return output;
}

function pool(input,side,channels) {
  const width=Math.floor(side/2),output=new Float32Array(width*width*channels);
  for(let y=0;y<width;y++) for(let x=0;x<width;x++) {
    const first=(2*y*side+2*x)*channels, target=(y*width+x)*channels;
    for(let c=0;c<channels;c++) {
      const i=first+c;
      output[target+c]=Math.max(input[i],input[i+channels],input[i+side*channels],input[i+(side+1)*channels]);
    }
  }
  return output;
}

export function predictPet(model,input) {
  const a=pool(convolve(input,32,3,model.layers[0]),30,12);
  const b=pool(convolve(a,15,12,model.layers[1]),13,24);
  const c=convolve(b,6,24,model.layers[2]);
  const dense=model.layers[3];
  let logit=dense.b[0];
  for(let i=0;i<c.length;i++) logit+=c[i]*dense.w[i];
  const score=1/(1+Math.exp(-logit));
  if(!Number.isFinite(score)) throw Error("Invalid output / Kết quả không hợp lệ.");
  return {label:model.labels[Number(score>=.5)],score};
}
