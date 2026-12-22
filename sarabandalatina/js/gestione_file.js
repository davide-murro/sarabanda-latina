var app = angular.module('sarabandalatina');
app.controller("gestione_file", function ($scope, $http, $rootScope) {
	$scope.mindate = new Date();
	$scope.files = [];
	$scope.sortedFiles = [];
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

		$scope.updateSortedFiles();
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

	$scope.updateSortedFiles = function () {
		if (!$scope.files || !$scope.files.length) {
			$scope.sortedFiles = [];
			return;
		}

		$scope.sortedFiles = $scope.files.slice();
		$scope.sortedFiles.sort(function (a, b) {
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

	$scope.select_file = function () {
		$rootScope.pl_loading = true;

		$scope.files = [];
		$scope.sortedFiles = [];

		$http({
			method: "POST",
			url: url + 'ajax/select_file.php',
		}).then(
			function success(response) {
				if (response.data.status) {
					$scope.files = response.data.response;
					$scope.updateSortedFiles();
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

	$scope.insert_file = function (file_dati, control) {
		$rootScope.pl_loading = true;

		var fd = new FormData();
		var file = document.getElementById('file').files[0];
		fd.append('file', file);
		fd.append('file_dati', JSON.stringify(file_dati));
		fd.append('control', control);

		if (file_dati) {
			$http({
				method: "POST",
				url: url + 'ajax/insert_file.php',
				data: fd,
				headers: { 'Content-Type': undefined },
			}).then(
				function success(response) {
					if (response.data.status) {
						$rootScope.toast("Operazione avvenuta con successo!");

						$scope.file_new = {};
						$scope.select_file();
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
