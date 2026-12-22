var app = angular.module('sarabandalatina');
app.controller("gestione_utenti", function ($scope, $http, $rootScope) {
	$scope.mindate = new Date();
	$scope.utenti = [];
	$scope.sortedUtenti = [];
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

		$scope.updateSortedUtenti();
	};

	$scope.isSorted = function (type) {
		for (var i = 0; i < $scope.sortCriteria.length; i++) {
			if ($scope.sortCriteria[i].type === type) {
				return true;
			}
		}
		return false;
	};

	$scope.isReverse = function (type) {
		for (var i = 0; i < $scope.sortCriteria.length; i++) {
			if ($scope.sortCriteria[i].type === type) {
				return $scope.sortCriteria[i].reverse;
			}
		}
		return false;
	};

	$scope.getSortIndex = function (type) {
		for (var i = 0; i < $scope.sortCriteria.length; i++) {
			if ($scope.sortCriteria[i].type === type) {
				return i + 1;
			}
		}
		return '';
	};

	$scope.updateSortedUtenti = function () {
		if (!$scope.utenti || !$scope.utenti.length) {
			$scope.sortedUtenti = [];
			return;
		}

		$scope.sortedUtenti = $scope.utenti.slice();
		$scope.sortedUtenti.sort(function (a, b) {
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

	$scope.select_utenti = function () {
		$rootScope.pl_loading = true;

		$scope.utenti = [];
		$scope.sortedUtenti = [];

		$http({
			method: "POST",
			url: url + 'ajax/select_utenti.php',
		}).then(
			function success(response) {
				if (response.data.status) {
					$scope.utenti = response.data.response;
					$scope.updateSortedUtenti();
				} else {
					$rootScope.alert_warning(response.data.response);
				}
				$rootScope.pl_loading = false;
			},
			function error(response) {
				$rootScope.alert_error(response.statusText);
				$rootScope.pl_loading = false;
			}
		);
	}

	$scope.insert_utente = function (utente, del) {
		$rootScope.pl_loading = true;

		if (utente && utente.mail) {
			$http({
				method: "POST",
				url: url + 'ajax/insert_utente.php',
				data: {
					utente: utente,
					delete: del,
				}
			}).then(
				function success(response) {
					if (response.data.status) {
						$rootScope.toast("Operazione avvenuta con successo!");

						$scope.utente_new = {};
						$scope.select_utenti();
					} else {
						$rootScope.alert_warning(response.data.response);
					}
					$rootScope.pl_loading = false;
				},
				function error(response) {
					$rootScope.alert_error(response.statusText);
					$rootScope.pl_loading = false;
				}
			);

		} else {
			$rootScope.alert_warning("Inserisci tutti i campi babbione!");
			$rootScope.pl_loading = false;
		}
	}

});
