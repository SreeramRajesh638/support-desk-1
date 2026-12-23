// User accounts: sign in and sign up.
// New passwords are saved only as a salted hash, never as plain text. Everything
// still runs in the browser, so this is for learning: real security needs a backend.
angular.module('supportDesk')
  .factory('UserService', ['$q', '$window', function ($q, $window) {
    var STORAGE_KEY = 'supportDesk.users';
    var DEMO_PASSWORD = 'demo123';

    // Ready-made accounts for trying the app
    var DEMO_USERS = [
      { role: 'manager', name: 'Asha Menon', email: 'manager@example.com' },
      { role: 'agent', name: 'Priya Nair', email: 'priya@example.com' },
      { role: 'agent', name: 'Arjun Mehta', email: 'arjun@example.com' },
      { role: 'agent', name: 'Kavya Iyer', email: 'kavya@example.com' },
      { role: 'agent', name: 'Rahul Das', email: 'rahul@example.com' },
      { role: 'customer', name: 'Ananya Rao', email: 'ananya.rao@example.com' },
      { role: 'customer', name: 'Vikram Singh', email: 'vikram.singh@example.com' }
    ];

    var signedUp = load();   // accounts created on the sign-up page

    function load() {
      try {
        var data = JSON.parse($window.localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data : [];
      } catch (e) {
        return [];
      }
    }

    function clean(email) {
      return email.trim().toLowerCase();
    }

    function find(list, email) {
      return list.find(function (u) { return u.email === clean(email); });
    }

    function toHex(buffer) {
      return Array.from(new Uint8Array(buffer)).map(function (byte) {
        return ('0' + byte.toString(16)).slice(-2);
      }).join('');
    }

    // Turns password + salt into a hash that cannot be turned back into the password
    function hash(password, salt) {
      var subtle = $window.crypto && $window.crypto.subtle;
      if (!subtle) {
        return $q.reject('Accounts need a secure address. Open the app from localhost or by double-clicking index.html.');
      }
      var encoder = new TextEncoder();
      return $q.when(
        subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
          .then(function (key) {
            return subtle.deriveBits(
              { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 200000 }, key, 256);
          })
          .then(toHex)
      );
    }

    function publicUser(user) {
      return { role: user.role, name: user.name, email: user.email };
    }

    // Both functions return a promise: the user on success, an error message on failure
    function signIn(email, password) {
      var wrong = 'The email or password is incorrect.';
      var demo = find(DEMO_USERS, email);
      if (demo) {
        return password === DEMO_PASSWORD ? $q.resolve(publicUser(demo)) : $q.reject(wrong);
      }
      var user = find(signedUp, email);
      if (!user) { return $q.reject(wrong); }
      return hash(password, user.salt).then(function (result) {
        return result === user.hash ? publicUser(user) : $q.reject(wrong);
      });
    }

    function signUp(name, email, password) {
      if (find(DEMO_USERS, email) || find(signedUp, email)) {
        return $q.reject('An account with this email already exists. Sign in instead.');
      }
      var salt = toHex($window.crypto.getRandomValues(new Uint8Array(16)));
      return hash(password, salt).then(function (result) {
        var user = { role: 'customer', name: name, email: clean(email), salt: salt, hash: result };
        signedUp.push(user);
        try {
          $window.localStorage.setItem(STORAGE_KEY, angular.toJson(signedUp));
        } catch (e) {
          // Storage blocked: the account works until the page is closed
        }
        return publicUser(user);
      });
    }

    return { DEMO_USERS: DEMO_USERS, DEMO_PASSWORD: DEMO_PASSWORD, signIn: signIn, signUp: signUp };
  }]);
