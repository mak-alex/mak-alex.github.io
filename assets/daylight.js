(() => {
  // Key colours of the same view. The light moves continuously between them
  // even though the little welcome letter only changes four times a day.
  const colours = {
    //            night      dawn       day        dusk
    zenith:    ['#101329', '#514c88', '#1c719f', '#392958'],
    middle:    ['#1d2852', '#ed96a1', '#58bbdb', '#d5505b'],
    horizon:   ['#554370', '#ffce87', '#a5e3f1', '#ff8b42'],
    low:       ['#b06062', '#fff2bd', '#ffefd2', '#ffd568'],
    cloud:     ['#4b4771', '#ffc4b2', '#f6fcff', '#ff9c53'],
    cloudBase: ['#302d53', '#bb7089', '#b3e5ec', '#9e3c56'],
    far:       ['#483d61', '#ae7283', '#83adc9', '#ae5052'],
    ridge:     ['#33345b', '#806084', '#5187a9', '#713750'],
    rock:      ['#282945', '#4b466e', '#345b80', '#412942'],
    snow:      ['#9288a9', '#ffd5ba', '#fff9e5', '#ff9651'],
    snowcap:   ['#c2c5db', '#fff2cb', '#ffffff', '#ffd889'],
    shadow:    ['#525378', '#b894b2', '#a4dae9', '#a15155'],
    crag:      ['#48416b', '#dd9693', '#74b0cf', '#a44743'],
    slope:     ['#232441', '#514669', '#387183', '#472e46'],
    hill:      ['#201d33', '#3e3554', '#24515b', '#2f2038'],
    houses:    ['#302942', '#76526c', '#6a828e', '#643449'],
    roofs:     ['#282237', '#53394a', '#495c70', '#472535'],
    street:    ['#191827', '#362a3c', '#2e3e50', '#311d29'],
    pine:      ['#141421', '#271c2c', '#102f32', '#221728'],
    glass:     ['#80505c', '#e19471', '#bfdee4', '#ff9356'],
  };
  const phases = ['night', 'dawn', 'day', 'dusk'];
  function mix(a, b, fraction) {
    const rgb = [1, 3, 5].map(i => {
      const start = parseInt(a.slice(i, i + 2), 16);
      const end = parseInt(b.slice(i, i + 2), 16);
      return Math.round(start + (end - start) * fraction).toString(16).padStart(2, '0');
    });
    return '#' + rgb.join('');
  }

  window.almatyLight = function almatyLight(date, preview = 'live') {
    const { sunrise, noon, sunset, now } = window.almatySun(date);
    const samples = { dawn: sunrise + 12, day: noon, dusk: sunset - 8, night: 0 };
    const minutes = samples[preview] ?? now;
    const stops = [sunrise - 75, samples.dawn, sunrise + 145, sunset - 145, samples.dusk, sunset + 75];
    const segment = stops.findIndex(t => minutes < t);
    const index = [0, 1, 2, 2, 3, 0];
    const left = index[segment - 1] ?? 0;
    const right = index[segment] ?? 0;
    const p = left === right ? 0 : (minutes - stops[segment - 1]) / (stops[segment] - stops[segment - 1]);
    const t = p * p * (3 - 2 * p);
    const palette = {};
    for (const [name, swatches] of Object.entries(colours)) {
      palette[name] = mix(swatches[left], swatches[right], t);
    }
    const [night, dawn, day, dusk] = phases.map((_, i) =>
      (left === i ? 1 - t : 0) + (right === i ? t : 0)
    );
    // Map the solar arc to the small part of the sky that fits over the desk.
    const arc = (minutes - sunrise) / (sunset - sunrise);
    return {
      phase: phases[t < 0.5 ? left : right],
      palette, night, dawn, day, dusk,
      sunX: Math.round(70 + 67 * arc),
      sunY: Math.round(31 - 25 * Math.sin(Math.PI * arc) - 8 * (dawn + dusk)),
      lamps: night + dawn * .24 + dusk * .6,
    };
  };
})();
