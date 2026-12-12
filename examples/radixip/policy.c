#include <stdio.h>
#include "radixip_policy.h"

int main(void) {
    int error = 0;
    RadixPolicyHandle *policy = radix_policy_new_from_yaml("policy.yaml", &error);
    if (policy == NULL) {
        fprintf(stderr, "Could not load policy: %d\n", error);
        return 1;
    }

    RadixIpValue address = {4, {192, 0, 2, 10}};
    RadixPolicyResult result;
    error = radix_policy_check(policy, &address, &result);
    radix_policy_free(policy);
    if (error != 0) {
        fprintf(stderr, "Could not evaluate policy: %d\n", error);
        return 1;
    }

    printf("%d %u\n", (int)result.decision, result.retry_after_seconds);
    return 0;
}
