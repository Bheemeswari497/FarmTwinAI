import api from './axios';

async function downloadPdf(url, fallbackFilename) {
  const res = await api.get(url, { responseType: 'blob' });
  const disposition = res.headers['content-disposition'] || '';
  const match = disposition.match(/filename="?([^"]+)"?/);
  const filename = match ? match[1] : fallbackFilename;
  const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export const downloadFarmReport = (farmId, farmName) => downloadPdf(`/api/reports/farm/${farmId}`, `${farmName}_farm_report.pdf`);
export const downloadSoilReport = (farmId, farmName) => downloadPdf(`/api/reports/soil/${farmId}`, `${farmName}_soil_report.pdf`);
