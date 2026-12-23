angular.module('supportDesk')
  .controller('TicketDetailController', ['$location', '$routeParams', 'SessionService', 'TicketService', 'ToastService',
    function ($location, $routeParams, SessionService, TicketService, ToastService) {
      var vm = this;
      vm.isCustomer = SessionService.is('customer');
      vm.isManager = SessionService.is('manager');
      vm.backUrl = '#!' + (vm.isCustomer ? '/customer' : '/tickets');
      vm.ticket = TicketService.getById($routeParams.id);

      // Customers can open only their own tickets
      if (vm.ticket && vm.isCustomer && vm.ticket.email.toLowerCase() !== SessionService.user.email) {
        vm.ticket = undefined;
      }
      if (!vm.ticket) { return; }

      vm.statuses = TicketService.STATUSES;
      vm.agents = TicketService.AGENTS;
      vm.status = vm.ticket.status;
      vm.agent = vm.ticket.agent;
      vm.comment = { text: '', internal: false };
      vm.confirming = false;

      vm.isActive = function () { return TicketService.isActive(vm.ticket); };
      vm.isOverdue = function () { return TicketService.isOverdue(vm.ticket); };
      vm.isDone = function (status) {
        return vm.statuses.indexOf(status) <= vm.statuses.indexOf(vm.ticket.status);
      };

      // Customers never see internal notes
      vm.canSee = function (comment) { return !vm.isCustomer || !comment.internal; };

      vm.change = function (field, value) {
        var changes = {};
        changes[field] = value;
        TicketService.update(vm.ticket.id, changes);
        vm.status = vm.ticket.status;
        ToastService.show(vm.isCustomer ? 'Request updated' : 'Ticket updated');
      };

      vm.addComment = function () {
        if (!vm.comment.text) { return; }
        TicketService.addComment(vm.ticket.id, {
          author: SessionService.user.name,
          text: vm.comment.text,
          internal: vm.comment.internal,
          fromCustomer: vm.isCustomer
        });
        vm.comment = { text: '', internal: false };
      };

      vm.remove = function () {
        TicketService.remove(vm.ticket.id);
        ToastService.show('Ticket deleted');
        $location.path('/tickets');
      };
    }]);
