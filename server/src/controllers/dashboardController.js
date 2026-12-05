import { getDashboard } from '../services/weatherData.js'

export async function dashboard(req, res) {
  const data = await getDashboard(req.user.id)

  res.json({ data })
}
