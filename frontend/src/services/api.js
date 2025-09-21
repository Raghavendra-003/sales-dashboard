export const fetchReport = async (startDate, endDate) => {
  try {
    const response = await fetch(
     `http://localhost:5000/api/reports?startDate=${startDate}&endDate=${endDate}`

    );
    if (!response.ok) {
      throw new Error("Failed to fetch analytics report");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API fetch error:", error);
    throw error;
  }
};
