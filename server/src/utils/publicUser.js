export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  temperatureUnit: true,
  windUnit: true,
  createdAt: true,
  updatedAt: true,
}

export function toPublicUser(user) {
  const { password: _password, ...publicUser } = user
  return publicUser
}
