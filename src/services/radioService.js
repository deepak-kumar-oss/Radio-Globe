export const radioService = {
  baseUrl: null,

  getBaseUrl: async function () {
    if (this.baseUrl) return this.baseUrl;
    try {
      const response = await fetch('https://dns.google/resolve?name=_api._tcp.radio-browser.info&type=SRV');
      const data = await response.json();
      if (data.Answer) {
        const hosts = data.Answer.map(ans => `https://${ans.data.split(' ')[3].replace(/\.$/, '')}/json`);
        this.baseUrl = hosts[Math.floor(Math.random() * hosts.length)];
      }
    } catch (error) {
      this.baseUrl = 'https://de1.api.radio-browser.info/json';
    }
    return this.baseUrl;
  },

  getCountries: async function () {
    const url = await this.getBaseUrl();
    const res = await fetch(`${url}/countries`);
    const data = await res.json();
    return data.filter(c => c.stationcount > 0);
  },

  
  getGlobalStations: async function () {
    console.log("[SERVICE] Fetching global radio network...");
    const url = await this.getBaseUrl();
    const res = await fetch(
      `${url}/stations/search?limit=3000&order=clickcount&reverse=true&hidebroken=true&has_geo_info=true`
    );
    const data = await res.json();
    
    return data
      .filter(s => s.geo_lat !== null && s.geo_long !== null && s.geo_lat !== "" && s.geo_long !== "")
      .map(s => ({
        ...s,
        lat: parseFloat(s.geo_lat),
        lng: parseFloat(s.geo_long)
      }));
  }
};