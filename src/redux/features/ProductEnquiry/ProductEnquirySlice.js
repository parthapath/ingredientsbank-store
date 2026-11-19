import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  showProductEnquiryModal: false,
  // { id, name, code } when the enquiry starts from a product page
  product: null,
};

const productEnquirySlice = createSlice({
  name: "productEnquiry",
  initialState,
  reducers: {
    /*
     * openProductEnquiryModal(true)          -> open for a new ingredient
     * openProductEnquiryModal({ product })   -> open about a specific product
     * openProductEnquiryModal(false)         -> close
     */
    openProductEnquiryModal: (state, action) => {
      const payload = action.payload;
      if (payload && typeof payload === "object") {
        state.showProductEnquiryModal = true;
        state.product = payload.product || null;
      } else {
        state.showProductEnquiryModal = Boolean(payload);
        state.product = null;
      }
    },
  },
});

export const { openProductEnquiryModal } = productEnquirySlice.actions;
export default productEnquirySlice.reducer;
