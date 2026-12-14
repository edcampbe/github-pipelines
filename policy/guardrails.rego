package main

import rego.v1

pod_specs contains spec if {
    input.kind == "Pod"
    spec := input.spec
}

pod_specs contains spec if {
    spec := input.spec.template.spec
}

pod_specs contains spec if {
    spec := input.spec.jobTemplate.spec.template.spec
}

deny contains msg if {
    some spec in pod_specs
    some key in {"containers", "initContainers", "ephemeralContainers"}
    some container in spec[key]
    container.securityContext.privileged == true
    msg := sprintf("Privileged container: %s", [object.get(container, "name", "unnamed")])
}

deny contains "Host networking is enabled" if {
    some spec in pod_specs
    spec.hostNetwork == true
}

deny contains msg if {
    some kind in {"aws_s3_bucket", "aws_s3_bucket_acl"}
    some name, blocks in input.resource[kind]
    some bucket in blocks
    bucket.acl in {"public-read", "public-read-write"}
    msg := sprintf("Public S3 bucket ACL: %s", [name])
}
