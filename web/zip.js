// UTF-8 ZIP, storage method 0. All filenames are supplied by the app.
function archive(files) {
  const encoder = new TextEncoder(), body = [], directory = [];
  const le = (n, size = 4) => Array.from({length:size}, (_,i) => n >>> (8*i) & 255);
  const hdr = (...parts) => new Uint8Array(parts.flat());
  let offset = 0, length = 0;
  for(const [name, text] of Object.entries(files)){
    const file = encoder.encode(name), data = encoder.encode(text);
    let crc = -1;
    for(const byte of data){
      crc ^= byte;
      for(let i=0;i<8;i++)crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const fields = [le(20,2),le(2048,2),le(0,2),le(0,2),le(33,2),le(~crc),
      le(data.length),le(data.length),le(file.length,2),le(0,2)].flat();
    const entry = hdr(le(0x04034b50),fields);
    body.push(entry,file,data);
    const record = hdr(le(0x02014b50),le(20,2),fields,le(0,2),le(0,2),le(0,2),le(0),le(offset));
    directory.push(record,file);
    length += record.length + file.length;
    offset += entry.length + file.length + data.length;
  }
  const count = le(Object.keys(files).length,2);
  return new Blob([...body,...directory,hdr(le(0x06054b50),le(0),count,count,le(length),le(offset),le(0,2))],
    {type:'application/zip'});
}
