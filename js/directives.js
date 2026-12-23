// Custom directives for drag and drop on the ticket board.
//
//   <article ticket-drag="t.id">                 makes a card draggable
//   <section ticket-drop="vm.move(id, status)">  runs the expression when a card is dropped
angular.module('supportDesk')

  .directive('ticketDrag', function () {
    return {
      restrict: 'A',
      link: function (scope, element, attrs) {
        element.attr('draggable', 'true');

        element.on('dragstart', function (event) {
          event.dataTransfer.setData('text', String(scope.$eval(attrs.ticketDrag)));
          event.dataTransfer.effectAllowed = 'move';
          element.addClass('dragging');
        });

        element.on('dragend', function () {
          element.removeClass('dragging');
        });
      }
    };
  })

  .directive('ticketDrop', function () {
    return {
      restrict: 'A',
      link: function (scope, element, attrs) {
        element.on('dragover', function (event) {
          event.preventDefault();   // the browser only allows a drop if this is called
          element.addClass('drop-here');
        });

        element.on('dragleave', function (event) {
          if (!element[0].contains(event.relatedTarget)) {
            element.removeClass('drop-here');
          }
        });

        element.on('drop', function (event) {
          event.preventDefault();
          element.removeClass('drop-here');
          var id = Number(event.dataTransfer.getData('text'));
          // Browser events happen outside AngularJS, so $apply updates the page
          scope.$apply(function () {
            scope.$eval(attrs.ticketDrop, { id: id });
          });
        });
      }
    };
  });
