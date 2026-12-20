export interface ProfileLink {
  id: "github" | "linkedin" | "twitter";
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  /** Single source of truth for the contact address. */
  email: string;
  phone: string;
  phoneHref: string;
  location: string;
  links: ProfileLink[];
}

export const profile: Profile = {
  name: "Ionut Nechita",
  email: "ionut_n2001@yahoo.com",
  phone: "+40 721 578 108",
  phoneHref: "tel:+40721578108",
  location: "Galati, România",
  links: [
    { id: "github", label: "GitHub", url: "https://github.com/ionutnechita" },
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://linkedin.com/in/ionut-nechita-12b77b76",
    },
    { id: "twitter", label: "Twitter", url: "https://twitter.com/sander440" },
  ],
};
