export interface LoginRequest {
    email: string;
    password: string;
}

export interface Location {
    location_Code: string;
    location_Name: string;
}

export interface LoginResponse {
    token: string;
    userName: string;
    locations: Location[];
}
