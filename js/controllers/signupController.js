// Creates a customer account and signs the customer in
angular.module('supportDesk')
  .controller('SignupController', ['$location', 'SessionService', 'ToastService', 'UserService',
    function ($location, SessionService, ToastService, UserService) {
      var vm = this;
      vm.error = '';
      vm.busy = false;

      vm.showError = function (form, field) {
        return form[field].$invalid && (form[field].$touched || form.$submitted);
      };

      vm.signUp = function (form) {
        vm.error = '';
        if (form.$invalid || vm.busy) { return; }
        if (vm.password !== vm.repeat) {
          vm.error = 'The two passwords do not match.';
          return;
        }
        vm.busy = true;
        UserService.signUp(vm.name, vm.email, vm.password)
          .then(function (user) {
            SessionService.signIn(user);
            ToastService.show('Account created');
            $location.path(SessionService.home());
          })
          .catch(function (message) { vm.error = message; })
          .finally(function () { vm.busy = false; });
      };
    }]);
