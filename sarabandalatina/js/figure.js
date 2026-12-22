var app = angular.module('sarabandalatina');
app.controller("figure", function ($scope, $http, $rootScope) {
	$scope.figure = [];
	$scope.sortedFigure = [];
	$scope.sortCriteria = [];

	$scope.toggleSort = function (type) {
		var existing = $scope.sortCriteria.find(function (criteria) {
			return criteria.type === type;
		});

		if (existing) {
			if (existing.reverse) {
				$scope.sortCriteria = $scope.sortCriteria.filter(function (criteria) {
					return criteria.type !== type;
				});
			} else {
				existing.reverse = true;
			}
		} else {
			$scope.sortCriteria.push({ type: type, reverse: false });
		}

		$scope.updateSortedFigure();
	};

	$scope.isSorted = function (type) {
		return $scope.sortCriteria.some(function (criteria) {
			return criteria.type === type;
		});
	};

	$scope.isReverse = function (type) {
		var existing = $scope.sortCriteria.find(function (criteria) {
			return criteria.type === type;
		});
		return existing ? existing.reverse : false;
	};

	$scope.getSortIndex = function (type) {
		var index = $scope.sortCriteria.findIndex(function (criteria) {
			return criteria.type === type;
		});
		return index >= 0 ? index + 1 : '';
	};

	$scope.updateSortedFigure = function () {
		if (!$scope.figure || !$scope.figure.length) {
			$scope.sortedFigure = [];
			return;
		}

		$scope.sortedFigure = $scope.figure.slice();
		$scope.sortedFigure.sort(function (a, b) {
			for (var i = 0; i < $scope.sortCriteria.length; i++) {
				var criteria = $scope.sortCriteria[i];
				var aValue = a[criteria.type];
				var bValue = b[criteria.type];

				if (aValue === bValue) {
					continue;
				}

				if (aValue === null || aValue === undefined) {
					return 1;
				}
				if (bValue === null || bValue === undefined) {
					return -1;
				}

				if (typeof aValue === 'number' && typeof bValue === 'number') {
					return criteria.reverse ? bValue - aValue : aValue - bValue;
				}

				var aText = String(aValue).toLowerCase();
				var bText = String(bValue).toLowerCase();
				var compareValue = aText.localeCompare(bText);
				return criteria.reverse ? -compareValue : compareValue;
			}

			return 0;
		});
	};

	$scope.select_file_utente = function () {
		$scope.figure = [];
		$scope.sortedFigure = [];

		$http({
			method: "POST",
			url: url + 'ajax/select_file_utente.php'
		}).then(
			function success(response) {
				if (response.data.status) {
					$scope.figure = response.data.response;
					$scope.updateSortedFigure();
				}
				else {
					$rootScope.alert_warning(response.data.response);
				}
				$scope.select_file_utente_completed = true;
			},
			function error(response) {
				$rootScope.alert_error(response.statusText + " Errore select_file_utente!");
				$scope.select_file_utente_completed = true;
			}
		);
	}

});