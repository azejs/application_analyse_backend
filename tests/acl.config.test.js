const { checkAccess } = require('../config/acl.config');

describe('acl.config checkAccess', () => {
  describe('user role', () => {
    it('grants a permission explicitly listed for the user role', () => {
      expect(checkAccess('user', 'api.get.profile')).toBe(true);
      expect(checkAccess('user', 'api.create.demande')).toBe(true);
    });

    it('denies a permission the user role does not have', () => {
      expect(checkAccess('user', 'api.create.user')).toBe(false);
      expect(checkAccess('user', 'api.manage.admins')).toBe(false);
    });
  });

  describe('admin role', () => {
    it('inherits all user permissions', () => {
      expect(checkAccess('admin', 'api.get.profile')).toBe(true);
    });

    it('has admin-specific permissions', () => {
      expect(checkAccess('admin', 'api.create.user')).toBe(true);
      expect(checkAccess('admin', 'api.get.users')).toBe(true);
    });

    it('does not have owner-only permissions', () => {
      expect(checkAccess('admin', 'api.manage.admins')).toBe(false);
    });
  });

  describe('owner role', () => {
    it('inherits user and admin permissions', () => {
      expect(checkAccess('owner', 'api.get.profile')).toBe(true);
      expect(checkAccess('owner', 'api.create.user')).toBe(true);
    });

    it('has owner-specific permissions', () => {
      expect(checkAccess('owner', 'api.manage.admins')).toBe(true);
      expect(checkAccess('owner', 'api.update.any.demande')).toBe(true);
    });
  });

  describe('invalid input', () => {
    it('returns a falsy value for an unknown role', () => {
      expect(checkAccess('ghost', 'api.get.profile')).toBeFalsy();
    });

    it('returns false for an unknown action on a known role', () => {
      expect(checkAccess('user', 'api.unknown.action')).toBe(false);
    });

    it('returns a falsy value when role is undefined', () => {
      expect(checkAccess(undefined, 'api.get.profile')).toBeFalsy();
    });
  });
});
