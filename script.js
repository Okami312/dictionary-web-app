const searchForm = document.querySelector(".search-word-form");
const searchInput = document.querySelector(".search-word-input");
const resultsContainer = document.querySelector(".results-container");
const searchButton = document.querySelector(".search-word-button");
const searchIcon = document.querySelector(".search-icon");
const loadingSpinner = document.querySelector(".search-word-spinner");
const wordNotFound = document.querySelector(".word-not-found");
const errorMessage = document.querySelector(".error-message");
const themeSwitcher = document.querySelector(".theme-switch");

const showLoading = () => {
  searchIcon.classList.add("hide");
  loadingSpinner.classList.remove("hide");
  searchButton.setAttribute("disabled", true);
  searchInput.setAttribute("disabled", true);
};

const hideLoading = () => {
  searchIcon.classList.remove("hide");
  loadingSpinner.classList.add("hide");
  searchButton.removeAttribute("disabled");
  searchInput.removeAttribute("disabled");
};

themeSwitcher.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
});

const fontPageChange = document.querySelector(".change-font-page");
const fontOptions = document.querySelector(".font-menu-selection");
const fontItemButton = fontOptions.querySelectorAll("button");

fontPageChange.addEventListener("click", () => {
  fontOptions.classList.toggle("show");
});

fontItemButton.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selectedFont = btn.textContent.trim();

    if (selectedFont === "Sans Serif") {
      document.body.style.fontFamily = "Arial, sans-serif";
    } else if (selectedFont === "Serif") {
      document.body.style.fontFamily = "Georgia, serif";
    } else if (selectedFont === "Mono") {
      document.body.style.fontFamily = "Courier New, monospace";
    }
    fontPageChange.childNodes[0].textContent = selectedFont + " ";

    fontOptions.classList.remove("show");
  });
});

const generateDefinitions = (definitions) => {
  definitions.forEach((definition) => {
    const section = document.createElement("section");
    const phonetic =
      definition.phonetic ||
      definition.phonetics?.find((p) => p.text)?.text ||
      "No phonetic available";
    section.innerHTML = `
      <h2>${definition.word}</h2>
      <p>${phonetic}</p>
    `;

    (definition.meanings || []).forEach((meaning) => {
      const meaningSubsection = document.createElement("div");
      const synonyms =
        meaning.synonyms && meaning.synonyms.length > 0
          ? meaning.synonyms.join(", ")
          : "None";

      meaningSubsection.innerHTML = `
        <div>
          <h3>${meaning.partOfSpeech}</h3>
          <hr>
        </div>
        <p>Meaning</p>
        <ul></ul>
        <p>Synonyms</p>
        <span>${synonyms}</span>
      `;

      const unorderedList = meaningSubsection.querySelector("ul");

      (meaning.definitions || []).forEach((defObj) => {
        const list = document.createElement("li");
        list.textContent = defObj.definition;

        if (defObj.example) {
          const examplePara = document.createElement("p");
          examplePara.textContent = defObj.example;
          list.appendChild(examplePara);
        }

        unorderedList.appendChild(list);
      });

      section.appendChild(meaningSubsection);
    });

    resultsContainer.appendChild(section);
  });
};

const handleSearchWord = async (e) => {
  e.preventDefault();
  const word = searchInput.value.trim();

  if (!word) {
    errorMessage.classList.remove("hide");
    wordNotFound.classList.add("hide");
    resultsContainer.classList.add("hide");
    return;
  } else {
    errorMessage.classList.add("hide");
  }

  showLoading();

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );
    if (response.status === 404) {
      throw new Error("No definitions found");
    }
    const data = await response.json();

    wordNotFound.classList.add("hide");
    resultsContainer.innerHTML = "";
    generateDefinitions(data);
    resultsContainer.classList.remove("hide");
  } catch (error) {
    resultsContainer.classList.add("hide");
    wordNotFound.classList.remove("hide");
  } finally {
    hideLoading();
  }
};

searchForm.addEventListener("submit", handleSearchWord);

document.addEventListener("click", (event) => {
  const isFontButton = fontPageChange.contains(event.target);
  const isDropdown = fontOptions.contains(event.target);

  if (!isFontButton && !isDropdown) {
    fontOptions.classList.add("hide");
  }
});
