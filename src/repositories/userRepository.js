const { db, nextId } = require('../database/memory');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const log = createLogger('Repository');

module.exports = {
  create(data) {
    const user = new User({ id: nextId('users'), ...data });
    db.users.set(user.id, user);
    log.debug('UserRepository.create', { id: user.id, email: user.email });
    return user;
  },

  findById(id) {
    log.debug('UserRepository.findById', { id });
    return db.users.get(id) || null;
  },

  findByEmail(email) {
    log.debug('UserRepository.findByEmail', { email });
    const wanted = email.toLowerCase();
    for (const u of db.users.values()) if (u.email.toLowerCase() === wanted) return u;
    return null;
  },
};
