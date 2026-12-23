// Main module and routes. Each route swaps the template inside <main ng-view>.
// "roles" lists who may open a route; the run block below checks it.
angular.module('supportDesk', ['ngRoute'])
  .config(['$routeProvider', function ($routeProvider) {
    function page(template, controller, roles) {
      return {
        templateUrl: 'views/' + template + '.html',
        controller: controller,
        controllerAs: 'vm',
        roles: roles
      };
    }

    var EVERYONE = ['manager', 'agent', 'customer'];
    var STAFF = ['manager', 'agent'];

    $routeProvider
      .when('/login', page('login', 'LoginController'))
      .when('/signup', page('signup', 'SignupController'))
      .when('/manager', page('manager', 'ManagerController', ['manager']))
      .when('/agent', page('agent', 'AgentDashboardController', ['agent']))
      .when('/customer', page('customer', 'CustomerController', ['customer']))
      .when('/tickets', page('ticket-list', 'TicketListController', STAFF))
      .when('/new', page('ticket-form', 'TicketFormController', EVERYONE))
      .when('/tickets/:id', page('ticket-detail', 'TicketDetailController', EVERYONE))
      .when('/tickets/:id/edit', page('ticket-form', 'TicketFormController', STAFF))
      .when('/agents', page('agents', 'AgentsController', ['manager']))
      .otherwise({ redirectTo: '/login' });
  }])

  // Route guard: signed-out users go to the login page, and signed-in users
  // go to their own dashboard if they may not open a page
  .run(['$rootScope', '$location', 'SessionService', function ($rootScope, $location, SessionService) {
    $rootScope.$on('$routeChangeStart', function (event, next) {
      var user = SessionService.user;
      var allowed = next.roles ? !!user && next.roles.indexOf(user.role) !== -1 : !user;
      if (!allowed && !next.redirectTo) {
        event.preventDefault();
        $location.path(SessionService.home()).search({}).replace();
      }
    });
  }]);
