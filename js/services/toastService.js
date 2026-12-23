// Shows a short message at the bottom of the screen for 3 seconds
angular.module('supportDesk')
  .factory('ToastService', ['$timeout', function ($timeout) {
    var toast = { message: '' };
    var timer;

    toast.show = function (message) {
      $timeout.cancel(timer);
      toast.message = message;
      timer = $timeout(function () { toast.message = ''; }, 3000);
    };

    return toast;
  }]);
