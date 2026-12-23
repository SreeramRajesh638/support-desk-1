// Controls the sidebar and the toast, which stay on screen for every route
angular.module('supportDesk')
  .controller('MainController', ['$location', 'SessionService', 'ThemeService', 'ToastService',
    function ($location, SessionService, ThemeService, ToastService) {
      var main = this;
      var MENUS = {
        manager: [
          { path: '/manager', label: 'Dashboard', icon: 'dashboard' },
          { path: '/tickets', label: 'Tickets', icon: 'tickets' },
          { path: '/agents', label: 'Agents', icon: 'agents' }
        ],
        agent: [
          { path: '/agent', label: 'My work', icon: 'work' },
          { path: '/tickets', label: 'All tickets', icon: 'tickets' }
        ],
        customer: [
          { path: '/customer', label: 'My requests', icon: 'general-question' }
        ]
      };

      main.session = SessionService;
      main.theme = ThemeService;
      main.toast = ToastService;
      main.query = '';

      main.menu = function () {
        return SessionService.user ? MENUS[SessionService.user.role] : [];
      };

      main.isActive = function (path) {
        var current = $location.path();
        return current === path || current.indexOf(path + '/') === 0;
      };

      // Opens the tickets page with the text from the top search box
      main.search = function () {
        $location.path('/tickets').search({ q: main.query });
        main.query = '';
      };

      main.signOut = function () {
        SessionService.signOut();
        $location.path('/login').search({});
      };
    }]);
