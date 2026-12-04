class User {
  constructor({ id, name, email, passwordHash, address = null, createdAt = new Date().toISOString() }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.address = address;
    this.createdAt = createdAt;
  }

  // Representação pública: nunca expõe o hash da senha.
  toPublic() {
    const { passwordHash, ...rest } = this;
    return rest;
  }
}

module.exports = User;
