// Resort contact details (one place to change them).
export const PHONE_DISPLAY = "+91 8088369946";
export const PHONE_TEL = "+918088369946";
export const EMAIL = "theexoticaagonda@gmail.com";
export const WHATSAPP_NUMBER = "918088369946";

export const whatsappLink = (text = "Hi, I'd like to enquire about a stay at The Exotica Agonda.") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
