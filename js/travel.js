// Local illustration only. The enquiry never leaves the page.
const vehicle = document.getElementById('vehicle');
function updateEnquiry() {
  document.getElementById('ride-name').textContent = vehicle.selectedOptions[0].text;
  document.getElementById('rate').textContent = '₹' + vehicle.value + '/km';
}
vehicle.addEventListener('change', updateEnquiry);
updateEnquiry();
vehicle.closest('.ride-option').hidden = false;
