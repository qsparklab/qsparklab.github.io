// Uncompressed ZIP for small, locally edited media sets. No third-party upload.
export function archive(entries) {
 const crc32=bytes=>{let n=-1;for(let c of bytes){n^=c;for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0)}return (n^-1)>>>0};
 const segment=(...parts)=>{const a=new Uint8Array(parts.reduce((s,p)=>s+p[0],0)),v=new DataView(a.buffer);let off=0;for(const [size,value] of parts){if(size===2)v.setUint16(off,value,true);else v.setUint32(off,value,true);off+=size}return a};
 const body=[],dir=[];let offset=0,size=0;
 for(const [filename,bytes] of entries){
  const name=new TextEncoder().encode(filename);
  const common=[[2,20],[2,0x800],[2,0],[2,0],[2,33],[4,crc32(bytes)],[4,bytes.length],[4,bytes.length],[2,name.length],[2,0]];
  const local=segment([4,0x04034b50],...common),central=segment([4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]);
  body.push(local,name,bytes);dir.push(central,name);offset+=local.length+name.length+bytes.length;size+=central.length+name.length;
 }
 const end=segment([4,0x06054b50],[2,0],[2,0],[2,entries.length],[2,entries.length],[4,size],[4,offset],[2,0]);
 return new Blob([...body,...dir,end],{type:'application/zip'});
}
