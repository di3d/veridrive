module veridrive::idp {
    use std::string::{Self, String};
    use std::signer;
    use std::vector;
    use aptos_framework::timestamp;
    use aptos_framework::account;
    use aptos_framework::event::{Self, EventHandle};
    use aptos_std::table::{Self, Table};

    // -------------------------------------------------------
    // Error codes
    // -------------------------------------------------------
    const E_NOT_ADMIN: u64                  = 1;
    const E_NOT_AUTHORIZED_ISSUER: u64      = 2;
    const E_IDP_ALREADY_EXISTS: u64         = 3;
    const E_IDP_NOT_FOUND: u64              = 4;
    const E_ISSUER_ALREADY_REGISTERED: u64  = 5;
    const E_ISSUER_NOT_FOUND: u64           = 6;
    const E_ALREADY_INITIALIZED: u64        = 7;

    // -------------------------------------------------------
    // Structs
    // -------------------------------------------------------

    /// Information about a registered national issuing authority.
    struct IssuerInfo has store, drop {
        country_code: String,   // ISO 3166-1 alpha-2, e.g. "SG", "US"
        authority_name: String, // e.g. "Singapore Traffic Police"
        is_active: bool,
    }

    /// A single International Driving Permit record.
    /// Stored in a Table keyed by the driver's wallet address.
    struct IDP has store, drop {
        holder_name: String,
        issuing_country: String,
        license_class: String,          // e.g. "B", "C", "D"
        domestic_license_hash: vector<u8>, // sha256 of the domestic license ID
        issued_at: u64,                 // Unix timestamp (seconds)
        expiry_timestamp: u64,          // Unix timestamp (seconds)
        issuer_address: address,
        is_revoked: bool,
    }

    /// Top-level registry stored at the admin/deployer address.
    struct VeriDriveRegistry has key {
        admin: address,
        issuers: Table<address, IssuerInfo>,
        idps: Table<address, IDP>,
        issue_events: EventHandle<IDPIssuedEvent>,
        revoke_events: EventHandle<IDPRevokedEvent>,
        register_issuer_events: EventHandle<IssuerRegisteredEvent>,
    }

    // -------------------------------------------------------
    // Events
    // -------------------------------------------------------

    struct IDPIssuedEvent has drop, store {
        driver: address,
        issuing_country: String,
        license_class: String,
        expiry_timestamp: u64,
        issued_at: u64,
    }

    struct IDPRevokedEvent has drop, store {
        driver: address,
        revoked_by: address,
        revoked_at: u64,
    }

    struct IssuerRegisteredEvent has drop, store {
        issuer_address: address,
        country_code: String,
        authority_name: String,
    }

    // -------------------------------------------------------
    // Admin functions
    // -------------------------------------------------------

    /// Called once by the deployer to set up the registry.
    public entry fun initialize(admin: &signer) {
        let admin_addr = signer::address_of(admin);
        assert!(!exists<VeriDriveRegistry>(admin_addr), E_ALREADY_INITIALIZED);

        move_to(admin, VeriDriveRegistry {
            admin: admin_addr,
            issuers: table::new(),
            idps: table::new(),
            issue_events: account::new_event_handle<IDPIssuedEvent>(admin),
            revoke_events: account::new_event_handle<IDPRevokedEvent>(admin),
            register_issuer_events: account::new_event_handle<IssuerRegisteredEvent>(admin),
        });
    }

    /// Register a national authority as a trusted IDP issuer.
    public entry fun register_issuer(
        admin: &signer,
        issuer_address: address,
        country_code: String,
        authority_name: String,
    ) acquires VeriDriveRegistry {
        let admin_addr = signer::address_of(admin);
        let registry = borrow_global_mut<VeriDriveRegistry>(admin_addr);

        assert!(registry.admin == admin_addr, E_NOT_ADMIN);
        assert!(!table::contains(&registry.issuers, issuer_address), E_ISSUER_ALREADY_REGISTERED);

        table::add(&mut registry.issuers, issuer_address, IssuerInfo {
            country_code: copy country_code,
            authority_name: copy authority_name,
            is_active: true,
        });

        event::emit_event(&mut registry.register_issuer_events, IssuerRegisteredEvent {
            issuer_address,
            country_code,
            authority_name,
        });
    }

    /// Deactivate a previously registered issuer.
    public entry fun deactivate_issuer(
        admin: &signer,
        issuer_address: address,
        admin_address: address,
    ) acquires VeriDriveRegistry {
        let admin_addr = signer::address_of(admin);
        let registry = borrow_global_mut<VeriDriveRegistry>(admin_address);

        assert!(registry.admin == admin_addr, E_NOT_ADMIN);
        assert!(table::contains(&registry.issuers, issuer_address), E_ISSUER_NOT_FOUND);

        let issuer = table::borrow_mut(&mut registry.issuers, issuer_address);
        issuer.is_active = false;
    }

    // -------------------------------------------------------
    // Issuer functions
    // -------------------------------------------------------

    /// Issue a new IDP for a driver. Only callable by a registered, active issuer.
    public entry fun issue_idp(
        issuer: &signer,
        admin_address: address,
        driver: address,
        holder_name: String,
        license_class: String,
        domestic_license_hash: vector<u8>,
        expiry_timestamp: u64,
    ) acquires VeriDriveRegistry {
        let issuer_addr = signer::address_of(issuer);
        let registry = borrow_global_mut<VeriDriveRegistry>(admin_address);

        // Verify the issuer is registered and active
        assert!(table::contains(&registry.issuers, issuer_addr), E_NOT_AUTHORIZED_ISSUER);
        let issuer_info = table::borrow(&registry.issuers, issuer_addr);
        assert!(issuer_info.is_active, E_NOT_AUTHORIZED_ISSUER);

        // Each driver can only hold one active IDP at a time
        assert!(!table::contains(&registry.idps, driver), E_IDP_ALREADY_EXISTS);

        let now = timestamp::now_seconds();
        let issuing_country = *&issuer_info.country_code;

        table::add(&mut registry.idps, driver, IDP {
            holder_name,
            issuing_country: copy issuing_country,
            license_class: copy license_class,
            domestic_license_hash,
            issued_at: now,
            expiry_timestamp,
            issuer_address: issuer_addr,
            is_revoked: false,
        });

        event::emit_event(&mut registry.issue_events, IDPIssuedEvent {
            driver,
            issuing_country,
            license_class,
            expiry_timestamp,
            issued_at: now,
        });
    }

    /// Revoke a driver's IDP. Only the original issuing authority can revoke.
    public entry fun revoke_idp(
        issuer: &signer,
        admin_address: address,
        driver: address,
    ) acquires VeriDriveRegistry {
        let issuer_addr = signer::address_of(issuer);
        let registry = borrow_global_mut<VeriDriveRegistry>(admin_address);

        assert!(table::contains(&registry.idps, driver), E_IDP_NOT_FOUND);

        let idp = table::borrow_mut(&mut registry.idps, driver);
        // Only the issuing authority can revoke
        assert!(idp.issuer_address == issuer_addr, E_NOT_AUTHORIZED_ISSUER);

        idp.is_revoked = true;

        let now = timestamp::now_seconds();
        event::emit_event(&mut registry.revoke_events, IDPRevokedEvent {
            driver,
            revoked_by: issuer_addr,
            revoked_at: now,
        });
    }

    // -------------------------------------------------------
    // View functions
    // -------------------------------------------------------

    #[view]
    public fun is_valid_idp(admin_address: address, driver: address): bool acquires VeriDriveRegistry {
        if (!exists<VeriDriveRegistry>(admin_address)) return false;

        let registry = borrow_global<VeriDriveRegistry>(admin_address);
        if (!table::contains(&registry.idps, driver)) return false;

        let idp = table::borrow(&registry.idps, driver);
        let now = timestamp::now_seconds();

        !idp.is_revoked && idp.expiry_timestamp > now
    }

    #[view]
    public fun get_idp_status(admin_address: address, driver: address): (bool, bool, u64) acquires VeriDriveRegistry {
        // Returns: (exists, is_revoked, expiry_timestamp)
        if (!exists<VeriDriveRegistry>(admin_address)) return (false, false, 0);

        let registry = borrow_global<VeriDriveRegistry>(admin_address);
        if (!table::contains(&registry.idps, driver)) return (false, false, 0);

        let idp = table::borrow(&registry.idps, driver);
        (true, idp.is_revoked, idp.expiry_timestamp)
    }

    #[view]
    public fun get_idp_details(
        admin_address: address,
        driver: address,
    ): (String, String, String, u64, u64, bool) acquires VeriDriveRegistry {
        // Returns: (holder_name, issuing_country, license_class, issued_at, expiry_timestamp, is_revoked)
        let registry = borrow_global<VeriDriveRegistry>(admin_address);
        let idp = table::borrow(&registry.idps, driver);
        (
            *&idp.holder_name,
            *&idp.issuing_country,
            *&idp.license_class,
            idp.issued_at,
            idp.expiry_timestamp,
            idp.is_revoked,
        )
    }

    #[view]
    public fun is_registered_issuer(admin_address: address, issuer_address: address): bool acquires VeriDriveRegistry {
        if (!exists<VeriDriveRegistry>(admin_address)) return false;
        let registry = borrow_global<VeriDriveRegistry>(admin_address);
        if (!table::contains(&registry.issuers, issuer_address)) return false;
        let issuer = table::borrow(&registry.issuers, issuer_address);
        issuer.is_active
    }
}
