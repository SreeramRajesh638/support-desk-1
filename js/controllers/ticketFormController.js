// Used for both "New ticket" (#!/new) and "Edit ticket" (#!/tickets/:id/edit)
angular.module('supportDesk')
  .controller('TicketFormController', ['$location', '$routeParams', 'SessionService', 'TicketService', 'ToastService',
    function ($location, $routeParams, SessionService, TicketService, ToastService) {
      var vm = this;
      vm.isEdit = !!$routeParams.id;
      vm.categories = TicketService.CATEGORIES;
      vm.priorities = TicketService.PRIORITIES;
      vm.agents = TicketService.AGENTS;
      vm.dueHours = TicketService.DUE_HOURS;
      vm.isCustomer = SessionService.is('customer');
      vm.noun = vm.isCustomer ? 'request' : 'ticket';
      vm.cancelUrl = '#!' + (vm.isEdit ? '/tickets/' + $routeParams.id : SessionService.home());

      if (vm.isEdit) {
        var existing = TicketService.getById($routeParams.id);
        if (!existing) {
          // The detail page shows the "Ticket not found" message
          $location.path('/tickets/' + $routeParams.id).replace();
          return;
        }
        vm.ticket = angular.copy(existing);   // a copy, so Cancel discards the changes
      } else {
        vm.ticket = { priority: 'Medium', agent: null };
        // The customer dashboard links here with a category, e.g. #!/new?category=Billing
        var category = $location.search().category;
        if (vm.categories.indexOf(category) !== -1) { vm.ticket.category = category; }
        if (vm.isCustomer) {
          vm.ticket.customer = SessionService.user.name;
          vm.ticket.email = SessionService.user.email;
        }
      }

      vm.showError = function (form, field) {
        return form[field].$invalid && (form[field].$touched || form.$submitted);
      };

      vm.save = function (form) {
        if (form.$invalid) { return; }
        var id = vm.ticket.id;
        if (vm.isEdit) {
          TicketService.update(id, vm.ticket);
          ToastService.show('Changes saved');
        } else {
          id = TicketService.create(vm.ticket).id;
          ToastService.show((vm.isCustomer ? 'Request ' : 'Ticket ') + id + ' created');
        }
        $location.path('/tickets/' + id).search({});
      };
    }]);
