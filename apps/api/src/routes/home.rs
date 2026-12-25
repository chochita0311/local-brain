//! Home (`/`), the calm entry screen reached through the brand mark. App launch
//! keeps its startup-screen redirect at `/desktop/start`.
use super::{bind, Params, EMPTY};
use crate::{state::AppState, transport::RequestContext};
use axum::{response::Response, routing::MethodFilter, Router};
use localbrain_core::backend::Result;
use serde_json::json;

fn home(state: &AppState, request: &RequestContext, _: &Params, _: &[u8]) -> Result<Response> {
    state.render(request, "home.html", json!({"active_page": "home"}), 200)
}

pub fn install(router: Router<AppState>) -> Router<AppState> {
    bind(router, "/", MethodFilter::GET, home, EMPTY)
}
