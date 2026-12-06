(function () {
  const meta = document.querySelector('meta[name="theme-color"]');

  function setTheme(isDay) {
    document.body.classList.toggle('night', !isDay);
    if (meta) meta.setAttribute('content', isDay ? '#f4f7fb' : '#07111f');
  }

  function solarIsDay(lat, lon, date) {
    const rad = Math.PI / 180;
    const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
    const gamma = 2 * Math.PI / 365 * (day - 1);
    const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
    const decl = 0.006918 - 0.399912 * Math.cos(gamma) +
      0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) +
      0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) +
      0.00148 * Math.sin(3 * gamma);
    const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
    const solarMinutes = (minutes + eqtime + 4 * lon) % 1440;
    const hourAngle = (solarMinutes / 4 - 180) * rad;
    const cosZenith = Math.sin(lat * rad) * Math.sin(decl) +
      Math.cos(lat * rad) * Math.cos(decl) * Math.cos(hourAngle);
    return cosZenith > Math.cos(90.833 * rad);
  }

  let coordinates = null;

  function fallback() {
    const hour = new Date().getHours();
    setTheme(hour >= 6 && hour < 18);
  }

  function updateTheme() {
    if (coordinates) setTheme(solarIsDay(coordinates.latitude, coordinates.longitude, new Date()));
    else fallback();
  }

  fallback();
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      position => {
        coordinates = position.coords;
        updateTheme();
      },
      () => {},
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 3600000 }
    );
  }
  setInterval(updateTheme, 60000);
})();
