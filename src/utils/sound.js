// Basit beep sesleri (WebAudio API)
function tone(freq=440, time=0.12, type='sine'){
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  osc.connect(gain)
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(0.001, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + time)
  osc.start()
  osc.stop(ctx.currentTime + time)
}
export function beepCorrect(){
  tone(880, 0.12, 'triangle')
}
export function beepWrong(){
  tone(160, 0.18, 'square')
}
