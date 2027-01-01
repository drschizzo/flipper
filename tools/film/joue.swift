import AVFoundation
// Joue des notes sur les instruments échantillonnés de GarageBand et Logic.   swiftc -O joue.swift -o joue ; joue <liste.json> <sortie> : chaque ligne {path,note,vel,dur,tail} rendue seule, en f32 stéréo 48 kHz
struct N: Decodable { let path: String; let note: UInt8; let vel: UInt8; let dur: Double; let tail: Double }
let list = try JSONDecoder().decode([N].self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
let out = FileManager.default; let dst = CommandLine.arguments[2]; out.createFile(atPath: dst, contents: nil)
let fh = FileHandle(forWritingAtPath: dst)!; let F = AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 2)!
let buf = AVAudioPCMBuffer(pcmFormat: F, frameCapacity: 512)!
for p in NSOrderedSet(array: list.map { $0.path }).array as! [String] {
  let e = AVAudioEngine(), s = AVAudioUnitSampler(); e.attach(s); e.connect(s, to: e.mainMixerNode, format: F)
  try e.enableManualRenderingMode(.offline, format: F, maximumFrameCount: 512); try e.start()
  do { try s.loadInstrument(at: URL(fileURLWithPath: p)) } catch { print("PANNE", p, error); }
  func run(_ n: Int, _ keep: Bool) throws -> [Float] { var r = [Float](); var left = n
    while left > 0 { let k = min(512, left); let st = try e.renderOffline(AVAudioFrameCount(k), to: buf); if st != .success { print("rendu", st.rawValue) }
      if keep { let a = buf.floatChannelData![0], b = buf.floatChannelData![1]; for i in 0..<k { r.append(a[i]); r.append(b[i]) } }; left -= k }; return r }
  _ = try run(24000, false)
  for (i, q) in list.enumerated() where q.path == p {
    s.startNote(q.note, withVelocity: q.vel, onChannel: 0); var x = try run(Int(q.dur * 48000), true); s.stopNote(q.note, onChannel: 0); x += try run(Int(q.tail * 48000), true)
    _ = try run(14400, false); let off = fh.offsetInFile; x.withUnsafeBytes { fh.write(Data($0)) }; print("N", i, off / 4, x.count / 2, x.map { abs($0) }.max()!) }
}
