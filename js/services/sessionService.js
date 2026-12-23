// Remembers who is signed in: { role, name, email }
angular.module('supportDesk')
  .factory('SessionService', ['$window', function ($window) {
    var STORAGE_KEY = 'supportDesk.signedIn';
    var HOME = { manager: '/manager', agent: '/agent', customer: '/customer' };
    var session = { user: load() };

    function load() {
      try {
        var user = JSON.parse($window.localStorage.getItem(STORAGE_KEY));
        return user && HOME[user.role] ? user : null;
      } catch (e) {
        return null;
      }
    }

    function save() {
      try {
        $window.localStorage.setItem(STORAGE_KEY, angular.toJson(session.user));
      } catch (e) {
        // Storage blocked: the user stays signed in until the page is closed
      }
    }

    session.signIn = function (user) { session.user = user; save(); };
    session.signOut = function () { session.user = null; save(); };
    session.is = function (role) { return !!session.user && session.user.role === role; };
    session.home = function () { return session.user ? HOME[session.user.role] : '/login'; };

    return session;
  }]);
