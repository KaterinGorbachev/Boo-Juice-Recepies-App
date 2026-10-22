// Login created with Vue, Vites minify and Firebase

describe("check that login form is successful", () => {
    beforeEach(() => {
        // URL is in config file env
        cy.visit("/");
        cy.clearCookies()

        // close cookies banner if present (retry-safe: waits for app to render,
        // no-op if the banner never appears)
        cy.get("body").then($body => {
            const $cookiesBanner = $body.find(".cmp-btn").filter(':contains("Aceptar todas")')
            if ($cookiesBanner.is(":visible")) {
                cy.wrap($cookiesBanner).click()
            }
        });

        // log out first if a previous test left a session active.
        // Wait for Vue/Firebase to settle on either the logged-in or logged-out
        // button before branching, otherwise a snapshot taken too early can miss
        // the logout button (it hasn't rendered yet) and the test proceeds as if
        // logged out when it isn't -- this is what causes failures on retry.
        // if not - race condition and test is flacky
        cy.get(".btn", { timeout: 10000 }).should($btns => {
            const text = $btns.map((i, el) => el.textContent.toLowerCase()).get().join(" ");
            expect(text.includes("log out") || text.includes("iniciar sesión o registrarse")).to.be.true;
        });

        cy.get("body").then($body => {
            const hasLogoutBtn = $body.find(".btn").filter((index, el) =>
                el.textContent.toLowerCase().includes("log out"),
            ).length > 0;

            if (hasLogoutBtn) {
                cy.get(".btn")
                    .filter((index, el) => el.textContent.toLowerCase().includes("log out"))
                    .click();
                cy.visit("/");
            }
        });

        cy.get(".btn")
            .filter((index, el) =>
                el.textContent.toLowerCase().includes("iniciar sesión o registrarse"),
            )
            .click();
        cy.get("h2").contains("Inicia sesión");
    });

    it("login form is visible", () => {

        cy.get("#email").should("have.attr", "placeholder", "ejemplo@tuemail.com");
        cy.get("#pass").should("have.attr", "placeholder", "Minimo 6 caracteres");
    });

    it('logs in with a valid account and reaches the profile page', () => {

        cy.env(['TEST_EMAIL', 'TEST_PASSWORD']).then(({ TEST_EMAIL, TEST_PASSWORD }) => {
            cy.visit("/");
            cy.get(".btn")
                .filter((index, el) =>
                    el.textContent.toLowerCase().includes("iniciar sesión o registrarse"),
                )
                .click();
            cy.get("h2").contains("Inicia sesión");
            cy.get('#email').type(TEST_EMAIL)
            cy.get('#pass').type(TEST_PASSWORD)
            cy.get('button[type=submit]').click()
            cy.contains('.info__user p', `Tu email: ${TEST_EMAIL}`)

        })

    })


    it('Authorised user can open form to load a new recepy', () => {
        cy.env(['TEST_EMAIL', 'TEST_PASSWORD']).then(({ TEST_EMAIL, TEST_PASSWORD }) => {
            cy.visit("/");
            cy.get(".btn")
                .filter((index, el) =>
                    el.textContent.toLowerCase().includes("iniciar sesión o registrarse"),
                )
                .click();
            cy.get("h2").contains("Inicia sesión");
            cy.get('#email').type(TEST_EMAIL)
            cy.get('#pass').type(TEST_PASSWORD)
            cy.get('button[type=submit]').click()
            cy.contains('.info__user p', `Tu email: ${TEST_EMAIL}`)
            cy.get('a').filter((index, el) => el.textContent.toLowerCase().includes("compartir una nueva receta"))
                .click();
            cy.url().should('include', '/nuevareceta')

        })



    })

    it('Not Authorised user can not open URL "/nuevareceta"', () => {
        cy.visit("/nuevareceta");
        cy.url().should('eq', Cypress.config().baseUrl);
        cy.contains('.btn', 'Iniciar sesión o registrarse');

    })





});







