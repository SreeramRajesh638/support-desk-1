angular.module('supportDesk')
  .controller('LoginController', ['$location', 'SessionService', 'UserService',
    function ($location, SessionService, UserService) {
      var vm = this;
      vm.demoUsers = UserService.DEMO_USERS;
      vm.email = '';
      vm.password = '';
      vm.error = '';
      vm.busy = false;

      // Fills in the form with a demo account
      vm.useDemo = function (user) {
        vm.email = user.email;
        vm.password = UserService.DEMO_PASSWORD;
        vm.error = '';
      };

      vm.signIn = function (form) {
        if (form.$invalid || vm.busy) { return; }
        vm.busy = true;
        vm.error = '';
        UserService.signIn(vm.email, vm.password)
          .then(function (user) {
            SessionService.signIn(user);
            $location.path(SessionService.home());
          })
          .catch(function (message) {
            vm.error = message;
            vm.password = '';
          })
          .finally(function () { vm.busy = false; });
      };
    }]);
