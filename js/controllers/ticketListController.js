angular.module('supportDesk')
  .controller('TicketListController', ['$location', 'TicketService', 'ToastService', function ($location, TicketService, ToastService) {
    var vm = this;
    var params = $location.search();   // e.g. #!/tickets?status=Open from the dashboard

    vm.tickets = TicketService.getAll();
    vm.statuses = TicketService.STATUSES;
    vm.priorities = TicketService.PRIORITIES;
    vm.columns = [
      { key: 'id', label: 'Ticket' },
      { key: 'subject', label: 'Subject' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
      { key: 'agent', label: 'Assigned to' },
      { key: 'createdAt', label: 'Created' }
    ];

    // Links that ask for one status or for overdue tickets open the list
    vm.view = params.view || (params.status || params.overdue ? 'list' : 'board');
    vm.isActive = TicketService.isActive;
    vm.isOverdue = TicketService.isOverdue;

    vm.search = params.q || '';
    vm.status = params.status || null;
    vm.priority = null;
    vm.overdueOnly = !!params.overdue;
    vm.sortKey = 'createdAt';
    vm.reverse = true;
    vm.page = 1;
    vm.pageSize = 8;

    vm.matches = function (t) {
      var text = ('TKT-' + t.id + ' ' + t.subject + ' ' + t.customer).toLowerCase();
      return text.indexOf((vm.search || '').toLowerCase()) !== -1 &&
        (!vm.status || t.status === vm.status) &&
        (!vm.priority || t.priority === vm.priority) &&
        (!vm.overdueOnly || TicketService.isOverdue(t));
    };

    vm.setView = function (view) {
      vm.view = view;
      vm.page = 1;
      if (view === 'board') { vm.status = null; }   // the board shows every status
    };

    // Called when a card is dropped on a column, or moved with its menu
    vm.move = function (id, status) {
      var ticket = TicketService.getById(id);
      if (!ticket || ticket.status === status) { return; }
      TicketService.update(id, { status: status });
      ToastService.show('Ticket ' + id + ' moved to ' + status);
    };

    // Priority and status sort by their real order, not alphabetically
    vm.sortValue = function (t) {
      if (vm.sortKey === 'priority') { return vm.priorities.indexOf(t.priority); }
      if (vm.sortKey === 'status') { return vm.statuses.indexOf(t.status); }
      return t[vm.sortKey] || '';
    };

    vm.sortBy = function (key) {
      vm.reverse = vm.sortKey === key ? !vm.reverse : false;
      vm.sortKey = key;
      vm.page = 1;
    };

    vm.ariaSort = function (key) {
      if (vm.sortKey !== key) { return 'none'; }
      return vm.reverse ? 'descending' : 'ascending';
    };

    vm.pageCount = function () {
      return Math.max(1, Math.ceil((vm.filtered || []).length / vm.pageSize));
    };

    vm.clear = function () {
      vm.search = '';
      vm.status = null;
      vm.priority = null;
      vm.overdueOnly = false;
      vm.page = 1;
      $location.search(vm.view === 'list' ? { view: 'list' } : {});
    };
  }]);
