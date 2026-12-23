let rowData = document.getElementById("rowData");
let searchContainer = document.getElementById("searchContainer");
let submitBtn;
let nameInputTouched = false;
let emailInputTouched = false;
let phoneInputTouched = false;
let ageInputTouched = false;
let passwordInputTouched = false;
let repasswordInputTouched = false;

document.getElementById("year").textContent = new Date().getFullYear();

// --------------Start Loader until document load--------------
$(function() {
  searchByName("").then(() => {
    // Bootstrap's d-flex is !important and would override the display:none that fadeOut leaves, so drop it once faded.
    $(".loading").fadeOut(500, function () {
      $(this).removeClass("d-flex")
    })
    $("body").css("overflow", "visible")
})
})

// --------------start of Nav methods --------------
function openNav() {
  $("nav").animate(
    {
      left: 0
    },
    500
  );
  $(".fa-bars").removeClass("fa-align-justify");
  $(".fa-bars").addClass("fa-x");
  for(let i = 0; i<5; i++) {
    $(".links li").eq(i).animate({
        top: 0 
    }, (i + 5) * 100);
  }
}
function closeNav() {
    let navWidth = $("nav .tab").outerWidth()
    $("nav").animate({
        left: -navWidth
    }, 500)
    $(".fa-bars").addClass("fa-align-justify");
    $(".fa-bars").removeClass("fa-x");
    $(".links li").animate({
        top: 300
    }, 500);
}

closeNav();

$("nav .fa-bars").on("click", () => {
    if($("nav").css("left") == "0px") {
        closeNav();
    } else {
        openNav();
    }
})
// --------------End of Nav methods --------------


// --------------start of API helper --------------
const API_URL = "https://www.themealdb.com/api/json/v1/1";

// Shows the inner loader while the request runs. Returns null and shows an error message when it fails.
async function fetchApi(path) {
  $(".inner-loading").removeClass("d-none");
  try {
    let api = await fetch(`${API_URL}/${path}`);
    if (!api.ok) throw new Error(`Request failed with status ${api.status}`);
    return await api.json();
  } catch (error) {
    showError();
    return null;
  } finally {
    $(".inner-loading").addClass("d-none");
  }
}

function showError() {
  rowData.innerHTML = `<div class="col-12 text-center py-5">
                          <i class="fa-solid fa-triangle-exclamation fa-3x mb-3"></i>
                          <h3>Something went wrong</h3>
                          <p>Check your connection and try again.</p>
                        </div>`;
}
// Text from the API is escaped before it goes into the page, so a quote or a tag in a name cannot break the HTML.
function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
// --------------End of API helper --------------


// --------------start of Meal methods --------------
function displayMeals(arr) {
  if (arr.length == 0) {
    rowData.innerHTML = `<div class="col-12 text-center py-5">
                            <i class="fa-solid fa-bowl-food fa-3x mb-3"></i>
                            <h3>No meals found</h3>
                            <p>Try another name or letter.</p>
                          </div>`;
    return;
  }
  let cartona = ``;
  for (let i = 0; i < arr.length; i++) {
    cartona += `<div class="col-md-3">
                    <div data-meal-id="${escapeHtml(arr[i].idMeal)}" role="button" tabindex="0" class="meal position-relative overflow-hidden rounded-2">
                        <img src="${escapeHtml(arr[i].strMealThumb)}" class="w-100" alt="${escapeHtml(arr[i].strMeal)}" loading="lazy">
                        <div class="layer position-absolute d-flex align-items-center justify-content-center text-black p-2">
                            <h3>${escapeHtml(arr[i].strMeal)}</h3>
                        </div>
                    </div>
                </div>`;
  }
  rowData.innerHTML = cartona;
}

async function getMealDetails(mealId) {
  rowData.innerHTML = "";
  searchContainer.innerHTML = "";
  let response = await fetchApi(`lookup.php?i=${encodeURIComponent(mealId)}`);
  if (response?.meals) displayMealDetails(response.meals[0]);
}

function displayMealDetails(meal) {
  searchContainer.innerHTML = "";

  let ingredients = ``;
  for(let i = 1; i <= 20; i++) {
    if (meal[`strIngredient${i}`]) {
      ingredients += `<li class="alert alert-info m-2 p-1">${escapeHtml(meal[`strMeasure${i}`])} ${escapeHtml(meal[`strIngredient${i}`])}</li>`
  }
  }
  let tags = meal.strTags?.split(",")
  if (!tags) tags = [];
  let tagsStr = ''
  for (let i = 0; i < tags.length; i++) {
      tagsStr += `
      <li class="alert alert-danger m-2 p-1">${escapeHtml(tags[i])}</li>`
  }
  let cartona = ` <div class="col-md-4">
                    <img class="w-100 rounded-3" src="${escapeHtml(meal.strMealThumb)}"
                        alt="${escapeHtml(meal.strMeal)}">
                        <h2>${escapeHtml(meal.strMeal)}</h2>
                  </div>
                  <div class="col-md-8">
                    <h2>Instructions</h2>
                    <p>${escapeHtml(meal.strInstructions)}</p>
                    <h3><span class="fw-bolder">Area : </span>${escapeHtml(meal.strArea)}</h3>
                    <h3><span class="fw-bolder">Category : </span>${escapeHtml(meal.strCategory)}</h3>
                    <h3>Recipes :</h3>
                    <ul class="list-unstyled d-flex g-3 flex-wrap">
                        ${ingredients}
                    </ul>

                    <h3>Tags :</h3>
                    <ul class="list-unstyled d-flex g-3 flex-wrap">
                        ${tagsStr}
                    </ul>

                    ${meal.strSource ? `<a target="_blank" rel="noopener noreferrer" href="${escapeHtml(meal.strSource)}" class="btn btn-success">Source</a>` : ""}
                    ${meal.strYoutube ? `<a target="_blank" rel="noopener noreferrer" href="${escapeHtml(meal.strYoutube)}" class="btn btn-danger">YouTube</a>` : ""}
                  </div>`;
rowData.innerHTML = cartona;
}
// One click handler for every card, reading what to open from its data attributes.
$("#rowData").on("click", "[data-meal-id]", function () { getMealDetails(this.dataset.mealId) });
$("#rowData").on("click", "[data-category]", function () { getCategoryMeals(this.dataset.category) });
$("#rowData").on("click", "[data-area]", function () { getAreaMeals(this.dataset.area) });
$("#rowData").on("click", "[data-ingredient]", function () { getIngredientsMeals(this.dataset.ingredient) });
// --------------End of Meal methods --------------

// Anything that acts as a button can also be used from the keyboard with Enter or Space.
$(document).on("keydown", "[role=button]", function (e) {
  if (e.key == "Enter" || e.key == " ") {
    e.preventDefault();
    this.click();
  }
});


// --------------start of Search methods --------------
function searchInputs() {
  searchContainer.innerHTML = ` <div class="row py-4 ">
                                  <div class="col-md-6 ">
                                      <input oninput="debounceSearch(searchByName, this.value)" class="form-control bg-transparent text-white got" type="text" placeholder="Search By Name">
                                  </div>
                                  <div class="col-md-6">
                                      <input oninput="debounceSearch(searchByFirstLetter, this.value)" maxlength="1" class="form-control bg-transparent text-white got" type="text" placeholder="Search By First Letter">
                                  </div>
                                </div>`;
  rowData.innerHTML = "";
}

let searchTimer;
let latestSearch = 0;

// Waits until the user stops typing for 400ms before searching.
function debounceSearch(search, term) {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => search(term.trim()), 400);
}

async function searchByName(term) {
  let searchId = ++latestSearch;
  let response = await fetchApi(`search.php?s=${encodeURIComponent(term)}`);
  // A newer search has started, so these results are out of date.
  if (searchId != latestSearch) return;
  if (response) displayMeals(response.meals ?? []);
}

async function searchByFirstLetter(term) {
  term == "" ? term = "a" : "";
  let searchId = ++latestSearch;
  let response = await fetchApi(`search.php?f=${encodeURIComponent(term)}`);
  if (searchId != latestSearch) return;
  if (response) displayMeals(response.meals ?? []);
}
// --------------End of Search methods --------------


// --------------start of Category methods --------------
async function getCategories() {
  rowData.innerHTML = "";
  searchContainer.innerHTML = "";
  let response = await fetchApi("categories.php");
  if (response) displayCategories(response.categories);
}

function displayCategories(arr) {
  let cartona = ``;
  for(let i = 0; i< arr.length; i++) {
    cartona += `<div class="col-md-3">
                    <div data-category="${escapeHtml(arr[i].strCategory)}" role="button" tabindex="0" class="meal position-relative overflow-hidden rounded-2">
                        <img class="w-100" src="${escapeHtml(arr[i].strCategoryThumb)}" alt="${escapeHtml(arr[i].strCategory)}" loading="lazy">
                        <div class="layer position-absolute text-center text-black p-2">
                            <h3>${escapeHtml(arr[i].strCategory)}</h3>
                            <p>${escapeHtml((arr[i].strCategoryDescription ?? "").split(" ").slice(0,20).join(" "))}</p>
                        </div>
                    </div>
                </div>`;
  }
  rowData.innerHTML = cartona;
}

async function getCategoryMeals(category) {
  rowData.innerHTML = "";
  let response = await fetchApi(`filter.php?c=${encodeURIComponent(category)}`);
  if (response) displayMeals((response.meals ?? []).slice(0, 20));
}
// --------------End of Category methods --------------


// --------------start of Area methods --------------
async function getArea() {
  rowData.innerHTML = "";
  searchContainer.innerHTML = "";
  let response = await fetchApi("list.php?a=list");
  if (response) displayArea(response.meals);
}

function displayArea(arr) {
  let cartona = ``;
  for(let i = 0; i < arr.length; i++) {
    cartona += `<div class="col-md-3">
                    <div data-area="${escapeHtml(arr[i].strArea)}" role="button" tabindex="0" class="rounded-2 text-center pointer">
                            <i class="fa-solid fa-house-laptop fa-4x"></i>
                            <h3>${escapeHtml(arr[i].strArea)}</h3>
                    </div>
                </div>`;
  }
  rowData.innerHTML = cartona;
}

async function getAreaMeals(area) {
  rowData.innerHTML = "";
  let response = await fetchApi(`filter.php?a=${encodeURIComponent(area)}`);
  if (response) displayMeals((response.meals ?? []).slice(0, 20));
}
// --------------End of Area methods --------------


// --------------start of Ingredients methods --------------
async function getIngredients() {
  rowData.innerHTML = "";
  searchContainer.innerHTML = "";
  let response = await fetchApi("list.php?i=list");
  if (response) displayIngredients(response.meals.slice(0, 20));
}

function displayIngredients(arr) {
  let cartona = ``;
  for(let i = 0; i< arr.length; i++) {
    cartona += `<div class="col-md-3">
                    <div data-ingredient="${escapeHtml(arr[i].strIngredient)}" role="button" tabindex="0" class="rounded-2 text-center pointer">
                            <i class="fa-solid fa-drumstick-bite fa-4x"></i>
                            <h3>${escapeHtml(arr[i].strIngredient)}</h3>
                            <p>${escapeHtml((arr[i].strDescription ?? "").split(" ").slice(0,20).join(" "))}</p>
                    </div>
                </div>`;
  }
  rowData.innerHTML = cartona;
}

async function getIngredientsMeals(ingredient) {
  rowData.innerHTML = "";
  let response = await fetchApi(`filter.php?i=${encodeURIComponent(ingredient)}`);
  if (response) displayMeals((response.meals ?? []).slice(0, 20));
}
// --------------End of Ingredients methods --------------


// --------------start of Contact methods --------------
function displayContact() {
  searchContainer.innerHTML = "";
  rowData.innerHTML = `<div class="contact min-vh-100 d-flex justify-content-center align-items-center">
                            <div class="container w-75 text-center">
                                <div class="row g-4">
                                    <div class="col-md-6">
                                        <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">
                                        <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Special characters and numbers not allowed
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control " placeholder="Enter Your Email">
                                        <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Email not valid *exemple@yyy.zzz
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control " placeholder="Enter Your Phone">
                                        <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Enter valid Phone Number
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control " placeholder="Enter Your Age">
                                        <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Enter an age from 1 to 120
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <input  id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Enter Your Password">
                                        <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Enter a valid password: at least eight characters, with at least one letter and one number
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <input  id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Repassword">
                                        <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">
                                            Passwords do not match
                                        </div>
                                    </div>
                                </div>
                                <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
                                <div id="submitMessage" class="alert alert-success mt-3 d-none" role="status">Thanks! Your message was sent.</div>
                            </div>
                          </div>`;
  submitBtn = document.getElementById("submitBtn");
  document.getElementById("nameInput").addEventListener("focus", () => {
    nameInputTouched = true;
  });
  document.getElementById("emailInput").addEventListener("focus", () => {
    emailInputTouched = true;
  });
  document.getElementById("phoneInput").addEventListener("focus", () => {
    phoneInputTouched = true;
  });
  document.getElementById("ageInput").addEventListener("focus", () => {
    ageInputTouched = true;
  });
  document.getElementById("passwordInput").addEventListener("focus", () => {
    passwordInputTouched = true;
  });
  document.getElementById("repasswordInput").addEventListener("focus", () => {
    repasswordInputTouched = true;
  });
  submitBtn.addEventListener("click", () => {
    for (let id of ["nameInput", "emailInput", "phoneInput", "ageInput", "passwordInput", "repasswordInput"]) {
      document.getElementById(id).value = "";
    }
    // Start over as a fresh form: nothing touched, no errors, the button disabled again.
    nameInputTouched = emailInputTouched = phoneInputTouched = ageInputTouched = passwordInputTouched = repasswordInputTouched = false;
    submitBtn.setAttribute("disabled", true);
    document.getElementById("submitMessage").classList.replace("d-none", "d-block");
  });
}

function inputsValidation() {
  if(nameInputTouched) {
    if (nameValidation()) {
      document.getElementById("nameAlert").classList.replace("d-block", "d-none")
  } else {
      document.getElementById("nameAlert").classList.replace("d-none", "d-block")
  }
  }
  if (emailInputTouched) {
    if (emailValidation()) {
        document.getElementById("emailAlert").classList.replace("d-block", "d-none")
    } else {
        document.getElementById("emailAlert").classList.replace("d-none", "d-block")
    }
  }
  if (phoneInputTouched) {
    if (phoneValidation()) {
        document.getElementById("phoneAlert").classList.replace("d-block", "d-none")
    } else {
        document.getElementById("phoneAlert").classList.replace("d-none", "d-block")
    }
  }
  if (ageInputTouched) {
    if (ageValidation()) {
        document.getElementById("ageAlert").classList.replace("d-block", "d-none")
    } else {
        document.getElementById("ageAlert").classList.replace("d-none", "d-block")
    }
  }
  if (passwordInputTouched) {
    if (passwordValidation()) {
        document.getElementById("passwordAlert").classList.replace("d-block", "d-none")
    } else {
        document.getElementById("passwordAlert").classList.replace("d-none", "d-block")
    }
  }
if (repasswordInputTouched) {
    if (repasswordValidation()) {
        document.getElementById("repasswordAlert").classList.replace("d-block", "d-none")
    } else {
        document.getElementById("repasswordAlert").classList.replace("d-none", "d-block")
    }
  }
  if (nameValidation() &&
        emailValidation() &&
        phoneValidation() &&
        ageValidation() &&
        passwordValidation() &&
        repasswordValidation()) {
        submitBtn.removeAttribute("disabled")
    } else {
        submitBtn.setAttribute("disabled", true)
    }
}

function nameValidation() {
  return (/^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value))
}

function emailValidation() {
  return (/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(document.getElementById("emailInput").value))
}

function phoneValidation() {
  return (/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(document.getElementById("phoneInput").value))
}

function ageValidation() {
  let age = Number(document.getElementById("ageInput").value);
  return Number.isInteger(age) && age >= 1 && age <= 120;
}

function passwordValidation() {
  return (/^(?=.*\d)(?=.*[a-zA-Z]).{8,}$/.test(document.getElementById("passwordInput").value))
}

function repasswordValidation() {
  let repassword = document.getElementById("repasswordInput").value;
  return repassword != "" && repassword == document.getElementById("passwordInput").value;
}
// --------------End of Contact methods --------------