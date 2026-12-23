// Customer dashboard: only the signed-in customer's own requests
angular.module('supportDesk')
  .controller('CustomerController', ['SessionService', 'TicketService', function (SessionService, TicketService) {
    var vm = this;
    vm.name = SessionService.user.name;
    vm.categories = TicketService.CATEGORIES;
    vm.statuses = TicketService.STATUSES;

    vm.requests = TicketService.getAll().filter(function (t) {
      return t.email.toLowerCase() === SessionService.user.email;
    });

    vm.isDone = function (ticket, status) {
      return vm.statuses.indexOf(status) <= vm.statuses.indexOf(ticket.status);
    };

    // The latest reply that the customer is allowed to see
    vm.lastReply = function (ticket) {
      return ticket.comments.filter(function (c) { return !c.internal; }).slice(-1)[0];
    };
  }]);
