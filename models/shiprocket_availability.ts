export interface ShipRocketAvailability {
    company_auto_shipment_insurance_setting?: boolean;
    covid_zones?: CovidZones;
    currency?: string;
    data?: Data;
    dg_courier?: number;
    eligible_for_insurance?: number;
    insurace_opted_at_order_creation?: boolean;
    is_allow_templatized_pricing?: boolean;
    is_latlong?: number;
    is_old_zone_opted?: boolean;
    is_zone_from_mongo?: boolean;
    label_generate_type?: number;
    on_new_zone?: number;
    seller_address?: unknown[];
    status?: number;
    timestamp?: Date;
    user_insurance_manadatory?: boolean;
}

export interface CovidZones {
    delivery_zone?: null;
    pickup_zone?: null;
}

export interface Data {
    available_courier_companies?: AvailableCourierCompany[];
    child_courier_id?: null;
    is_recommendation_enabled?: number;
    is_rocketExpress_shipment?: number;
    promise_recommended_courier_company_id?: null;
    recommendation_advance_rule?: number;
    recommendation_level?: string;
    recommended_by?: RecommendedBy;
    recommended_courier_company_id?: number;
    shiprocket_recommended_courier_id?: number;
}

export interface AvailableCourierCompany {
    Attempt_Speed?: number;
    NDR_Reattempt?: number;
    RAD_Pendency?: number;
    "RTO w/o_Attempt"?: number;
    SLA_Adherence?: number;
    SLA_Breach?: number;
    air_max_weight?: string;
    api_edd?: number;
    assured_amount?: number;
    base_courier_id?: null;
    base_weight?: string;
    blocked?: number;
    call_before_delivery?: string;
    charge_weight?: number;
    city?: string;
    cod?: number;
    cod_charges?: number;
    cod_multiplier?: number;
    cost?: string;
    courier_company_id?: number;
    courier_name?: string;
    courier_type?: string;
    coverage_charges?: number;
    cutoff_time?: string;
    delivery_boy_contact?: string;
    delivery_performance?: number;
    description?: string;
    edd?: string;
    edd_fallback?: EddFallback;
    entry_tax?: number;
    estimated_delivery_days?: string;
    etd?: string;
    etd_hours?: number;
    format_id?: number;
    freight_charge?: number;
    id?: number;
    is_custom_rate?: number;
    is_hyperlocal?: boolean;
    is_international?: number;
    is_rto_address_available?: boolean;
    is_surface?: boolean;
    local_region?: number;
    metro?: number;
    min_weight?: number;
    mode?: number;
    new_edd?: number;
    odablock?: boolean;
    other_charges?: number;
    others?: string;
    pickup_availability?: string;
    pickup_performance?: number;
    pickup_priority?: string;
    pickup_supress_hours?: number;
    pod_available?: string;
    postcode?: string;
    qc_courier?: number;
    rank?: string;
    rate?: number;
    rating?: number;
    realtime_tracking?: string;
    reason?: string;
    region?: number;
    rto_charges?: number;
    rto_performance?: number;
    seconds_left_for_pickup?: number;
    secure_shipment_disabled?: boolean;
    ship_type?: number;
    state?: string;
    suppress_date?: string;
    suppress_text?: string;
    suppression_dates?: SuppressionDates | null;
    surface_max_weight?: string;
    surge?: Surge[];
    tracking_performance?: number;
    volumetric_max_weight?: null;
    weight_cases?: number;
    whatsapp_charges?: number;
    zone?: string;
    delivery_delay?: boolean;
}

export interface EddFallback {
    bi?: string;
}

export interface SuppressionDates {
    action_on?: string;
    blocked_fm?: string;
    blocked_lm?: string;
}

export interface Surge {
    charge?: number;
    cod_surge?: number;
    rule_id?: number;
    type?: string;
}

export interface RecommendedBy {
    id?: number;
    title?: string;
}