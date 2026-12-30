(() => {
  const rad = Math.PI / 180;
  // City centre: https://www.timeanddate.com/worldclock/kazakstan/almaty?n=382
  const latitude = 43.25 * rad;
  const longitude = 76 + 55 / 60; // Almaty, east of Greenwich
  const epoch = Date.UTC(2000, 0, 1, 12);
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Almaty', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  });

  function local(date) {
    const parts = {};
    for (const { type, value } of clock.formatToParts(date)) {
      if (type !== 'literal') parts[type] = Number(value);
    }
    return parts;
  }

  window.almatySun = function almatySun(date) {
    const { year, month, day, hour, minute } = local(date);
    const now = hour * 60 + minute + date.getUTCSeconds() / 60;
    // Use the daytime offset even when a clock change repeats an hour at night.
    const utcNoon = Date.UTC(year, month - 1, day, 12);
    const civil = local(utcNoon);
    const offset = civil.hour * 60 + civil.minute - 720;

    // USNO solar coordinates at local mean noon, in days from J2000.
    // https://aa.usno.navy.mil/faq/sun_approx
    const days = (utcNoon - epoch) / 86400000 - longitude / 360;
    const anomaly = (357.529 + 0.98560028 * days) * rad;
    const mean = (280.459 + 0.98564736 * days) * rad;
    const ecliptic = mean + rad * (1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly));
    const tilt = (23.439 - 0.00000036 * days) * rad;
    const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
    const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
    const delta = mean - ascension;
    const equation = 4 * Math.atan2(Math.sin(delta), Math.cos(delta)) / rad;

    // NOAA standard horizon including refraction and the Sun's apparent radius.
    // https://gml.noaa.gov/grad/solcalc/solareqns.PDF
    const noon = 720 + offset - 4 * longitude - equation;
    const hourAngle = Math.acos(
      (Math.cos(90.833 * rad) - Math.sin(latitude) * Math.sin(declination)) /
      (Math.cos(latitude) * Math.cos(declination))
    );
    const halfDay = 4 * hourAngle / rad;
    return { sunrise: noon - halfDay, sunset: noon + halfDay, noon, now };
  };
})();
