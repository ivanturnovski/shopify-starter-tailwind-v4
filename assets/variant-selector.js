import formatShopifyMoney from "@theme/shopify-format-money";

export default class VariantSelector extends HTMLElement {
  constructor() {
    super();
  }

  get sectionId() {
    return this.getAttribute("data-section-id");
  }

  connectedCallback() {
    formatShopifyMoney();
    this.variants = JSON.parse(
      document.querySelector("#product-variants")?.textContent || "{}",
    );
    this.idInput = this.closest("form")?.querySelector("input[name='id']");
    this.selectors = this.querySelectorAll("input[type='radio']");

    this.handleChange = this.handleChange.bind(this);

    this.selectors.forEach((selector) => {
      selector.addEventListener("change", this.handleChange);
    });
  }

  disconnectedCallback() {
    this.selectors.forEach((selector) => {
      selector.removeEventListener("change", this.handleChange);
    });
  }

  handleChange() {
    var selectedOption = [];

    this.querySelectorAll('input[type="radio"]:checked').forEach((radio) => {
      selectedOption.push(radio.value);
    });

    var matchedVariant = this.variants.find((variant) => {
      var pass = true;
      for (var i = 0; i < selectedOption.length; i++) {
        if (selectedOption.indexOf(variant.options[i]) === -1) {
          pass = false;
          break;
        }
      }
      return pass;
    });

    console.log(matchedVariant);
    this.idInput.value = matchedVariant.id;
    this.updateURL(matchedVariant.id);
    this.updateVariants(matchedVariant.id);
    this.updatePrice(matchedVariant.price);
  }

  updateURL(variantId) {
    const url = new URL(window.location.href);
    url.searchParams.set("variant", variantId);
    window.history.pushState({}, "", url);
  }
  updatePrice(price) {
    const priceElement = document.querySelector("#product-price");
    priceElement.innerHTML = Shopify.customFormatMoney(price, "{{amount}}");
  }

  updateVariants(variantId) {
    const url = `${window.location.pathname}?variant=${variantId}&section_id=${this.sectionId}`;
    console.log(url);

    fetch(url)
      .then((response) => {
        return response.text();
      })
      .then((data) => {
        console.log(data);

        const newContentVariants = new DOMParser()
          .parseFromString(data, "text/html")
          .querySelector("#variant-selector");

        document.querySelector("#variant-selector").innerHTML =
          newContentVariants.innerHTML;
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Error fetching variant:", error);
        }
      });
  }
}

customElements.define("variant-selector", VariantSelector);
