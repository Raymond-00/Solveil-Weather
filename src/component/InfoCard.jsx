function InfoCard({ icon, title, value }) {
    return (
        <div className="card">
            <h3 className="card-title">
                {icon}
                {title}
            </h3>
            <p className="card-value">{value}</p>
        </div>
    )
}

export default InfoCard